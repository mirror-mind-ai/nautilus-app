import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import {
  clearCompactionNoticesOnNewTurn,
  compactionNoticeOf,
  dropCompactionNotice,
  putCompactionNotice,
  type CompactionStatus,
} from "../app/compactionNoticeLifecycle";
import { enqueueMessage, holdWaitingQueue, markQueueSending, type CompactionQueueMap } from "../domain/compactionQueue";
import {
  compactingJourneyIds,
  conversationIsCompacting,
  finishConversationCompaction,
  journeyIsCompacting,
  startConversationCompaction,
} from "../domain/conversationCompactions";
import { journeyWorkspace, type JourneyWorkspace } from "../domain/journeyWorkspaceKey";

const a = journeyWorkspace("journey-x", "thread-a");
const b = journeyWorkspace("journey-x", "thread-b");
const c = journeyWorkspace("journey-y", "thread-c");

describe("CR308: conversations compact at once", () => {
  it("a conversation, its sibling and a conversation of another Journey compact together", () => {
    let compactions = startConversationCompaction([], a);
    compactions = startConversationCompaction(compactions, b);
    compactions = startConversationCompaction(compactions, c);

    expect([a, b, c].map((workspace) => conversationIsCompacting(compactions, workspace))).toEqual([true, true, true]);
    expect(compactingJourneyIds(compactions)).toEqual(["journey-x", "journey-y"]);
  });

  it("claims a conversation once, and the end of one leaves the others compacting", () => {
    const both = startConversationCompaction(startConversationCompaction([], a), b);
    expect(startConversationCompaction(both, a)).toBe(both);

    const left = finishConversationCompaction(both, a);
    expect(conversationIsCompacting(left, a)).toBe(false);
    expect(conversationIsCompacting(left, b)).toBe(true);
    expect(journeyIsCompacting(left, "journey-x")).toBe(true);
    expect(journeyIsCompacting(finishConversationCompaction(left, b), "journey-x")).toBe(false);
    expect(finishConversationCompaction(left, c)).toBe(left);
  });

  it("a conversation whose thread is not known yet is not the one compacting", () => {
    expect(conversationIsCompacting(startConversationCompaction([], a), journeyWorkspace("journey-x", null))).toBe(false);
  });
});

describe("CR308: each compaction keeps its own notice", () => {
  const notice = (workspace: JourneyWorkspace, status: CompactionStatus, nothingToDo?: true) => ({
    journeyId: workspace.journeyId,
    threadId: workspace.threadId ?? "",
    operation: { status },
    ...(nothingToDo ? { nothingToDo } : {}),
  });

  it("shows each conversation its own progress", () => {
    const notices = putCompactionNotice(putCompactionNotice({}, notice(a, "running")), notice(c, "running"));
    expect(compactionNoticeOf(notices, a)?.operation.status).toBe("running");
    expect(compactionNoticeOf(notices, c)?.operation.status).toBe("running");
    expect(compactionNoticeOf(notices, b)).toBeUndefined();
    expect(compactionNoticeOf(notices, journeyWorkspace("journey-x", null))).toBeUndefined();
  });

  it("a later notice of a conversation replaces its own and no other", () => {
    const running = putCompactionNotice(putCompactionNotice({}, notice(a, "running")), notice(b, "running"));
    const done = putCompactionNotice(running, notice(a, "completed"));
    expect(compactionNoticeOf(done, a)?.operation.status).toBe("completed");
    expect(compactionNoticeOf(done, b)).toBe(compactionNoticeOf(running, b));
  });

  it("a turn clears its own conversation's success, and leaves a sibling's", () => {
    const notices = putCompactionNotice(putCompactionNotice({}, notice(a, "completed")), notice(b, "completed"));
    const afterTurnInB = clearCompactionNoticesOnNewTurn(notices, b);
    expect(compactionNoticeOf(afterTurnInB, a)).toBe(compactionNoticeOf(notices, a));
    expect(compactionNoticeOf(afterTurnInB, b)).toBeUndefined();

    const failed = putCompactionNotice({}, notice(a, "failed"));
    expect(clearCompactionNoticesOnNewTurn(failed, a)).toBe(failed);
    expect(clearCompactionNoticesOnNewTurn(failed, c)).toBe(failed);
  });

  it("an expiry or a dismissal drops the notice it was meant for, not a newer one", () => {
    const refused = notice(a, "failed", true);
    const notices = putCompactionNotice(putCompactionNotice({}, refused), notice(b, "running"));
    const dropped = dropCompactionNotice(notices, refused);
    expect(compactionNoticeOf(dropped, a)).toBeUndefined();
    expect(compactionNoticeOf(dropped, b)?.operation.status).toBe("running");

    const newer = putCompactionNotice(notices, notice(a, "running"));
    expect(dropCompactionNotice(newer, refused)).toBe(newer);
  });
});

describe("CR308: a failed compaction holds its own conversation's queue", () => {
  it("holds the waiting queue of that conversation and no other", () => {
    let queues: CompactionQueueMap = enqueueMessage({}, "journey-x__conversation_a", "one").queues;
    queues = enqueueMessage(queues, "journey-x__conversation_b", "two").queues;

    const held = holdWaitingQueue(queues, "journey-x__conversation_a", "The compaction failed: boom");
    expect(held["journey-x__conversation_a"]).toEqual({ items: ["one"], state: "held", heldReason: "The compaction failed: boom" });
    expect(held["journey-x__conversation_b"]?.state).toBe("waiting");

    const sending = markQueueSending(queues, "journey-x__conversation_a");
    expect(holdWaitingQueue(sending, "journey-x__conversation_a", "boom")).toBe(sending);
    expect(holdWaitingQueue(queues, "journey-z", "nothing")).toBe(queues);
  });
});

describe("CR308: the App asks about the conversation, and about the Journey only where the Journey is meant", () => {
  const compaction = appSource.slice(
    appSource.indexOf("async function compactSelectedConversationNow()"),
    appSource.indexOf("async function loadCompleteSegmentHistory()"),
  );

  it("keeps no single compaction slot", () => {
    expect(appSource).not.toMatch(/\bcompactingJourneyId\b/);
    expect(appSource).not.toContain("setCompactingJourneyId");
    expect(appSource).not.toContain("compactionOperation");
    expect(appSource).not.toContain("holdJourneyQueues");
  });

  it("blocks the conversation on screen only by its own compaction", () => {
    expect(appSource).toContain("const compactionInFlight = conversationIsCompacting(compactingConversations, compactionWorkspace);");
    expect(appSource).toContain("compactionActive: compactionInFlight,");
    expect(compaction).toContain("if (!conversationAvailability.canSend || compactionInFlight) return;");
  });

  it("claims the conversation it compacts and releases it however it ends", () => {
    expect(compaction).toContain("const compacted = workspaceOfAuthority(authority);");
    expect(compaction).toContain("setCompactingConversations((current) => startConversationCompaction(current, compacted));");
    const ending = compaction.slice(compaction.lastIndexOf("} finally {"));
    expect(ending).toContain("setCompactingConversations((current) => finishConversationCompaction(current, compacted));");
  });

  it("reads the Journey where the Journey is meant", () => {
    expect(appSource).toContain("const selectedJourneyCompacting = journeyIsCompacting(compactingConversations, selectedJourney);");
    expect(appSource).toContain("compacting: selectedJourneyCompacting,");
    expect(appSource).toContain("compacting: journeyIsCompacting(compactingConversations, journey.id),");
    expect(appSource).toContain("compactingJourneyIds: compactingJourneyIds(compactingConversations),");
    const deletion = appSource.slice(appSource.indexOf("function requestDesktopConversationDeletion("));
    expect(deletion.slice(0, 400)).toContain("journeyIsCompacting(compactingConversations, journeyId)");
  });

  it("shows a conversation its own notice, and a failure holds its own queue", () => {
    expect(appSource).toContain("const selectedCompactionNotice = compactionNoticeOf(compactionNotices, compactionWorkspace);");
    expect(compaction).toContain("const queueKey = selectedQueueKey;");
    expect(compaction).toContain("updateCompactionQueues((current) => holdWaitingQueue(current, queueKey,");
  });

  it("keeps CR104's leaf state with its conversation", () => {
    expect(appSource).not.toContain("compactedLeaf?.journeyId === selectedJourney");
    expect(appSource.match(/compactedLeaf && sameJourneyWorkspace\(compactedLeaf, compactionWorkspace\)/g)).toHaveLength(2);
    expect(appSource).toContain("setCompactedLeaf((current) => (current && sameJourneyWorkspace(current, ownerWorkspace) ? undefined : current));");
  });
});

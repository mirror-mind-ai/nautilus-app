import { describe, expect, it } from "vitest";
import appSource from "../app/App.tsx?raw";
import { compactionNoticeOf, putCompactionNotice } from "../app/compactionNoticeLifecycle";
import { journeyCatalogState } from "../app/conversationCatalogState";
import {
  conversationIsCompacting,
  loadedConversationWorkspace,
  startConversationCompaction,
} from "../domain/conversationCompactions";
import { journeyWorkspace, workspaceOfAuthority } from "../domain/journeyWorkspaceKey";

// CR311. The Navigator compacted the conversation of a Journey in a dev build and saw nothing: no
// notice that it was working, none that it was done, and none for Pi's refusal of a session too small.
// The compaction ran. What was missing is that the screen asked about another conversation than the one
// the compaction claimed.
describe("CR311: the screen asks about the conversation the compaction claimed", () => {
  const journeyId = "reading-list";
  const rootThread = { threadId: "nautilus-thread-reading-list" };
  // What compactSelectedConversationNow claims and writes its notices under.
  const claimed = workspaceOfAuthority({ journeyId, threadId: rootThread.threadId });
  const operation = { id: "manual-compaction", kind: "compaction", name: "Context compaction", status: "running" } as const;

  it("shows why the old question failed: the conversation list is read only when the Journey is expanded", () => {
    // `selectedThreadId` in the App is the catalog's root thread for the Journey's own conversation,
    // and the catalog of a Journey nobody expanded has none.
    const idleCatalog = journeyCatalogState({}, journeyId);
    expect(idleCatalog.rootThreadId).toBeUndefined();

    const asked = journeyWorkspace(journeyId, idleCatalog.rootThreadId ?? null);
    const compactions = startConversationCompaction([], claimed);
    const notices = putCompactionNotice({}, { journeyId, threadId: rootThread.threadId, operation });
    expect(conversationIsCompacting(compactions, asked)).toBe(false);
    expect(compactionNoticeOf(notices, asked)).toBeUndefined();
  });

  it("asks about the conversation that is loaded, which is the one the compaction claims", () => {
    const asked = loadedConversationWorkspace(journeyId, rootThread);
    const compactions = startConversationCompaction([], claimed);
    const notices = putCompactionNotice({}, { journeyId, threadId: rootThread.threadId, operation });
    expect(asked).toEqual(claimed);
    expect(conversationIsCompacting(compactions, asked)).toBe(true);
    expect(compactionNoticeOf(notices, asked)?.operation.status).toBe("running");
  });

  it("asks about no conversation while none is loaded, or when the loaded one is another Journey's", () => {
    expect(loadedConversationWorkspace(journeyId, undefined)).toEqual(journeyWorkspace(journeyId, null));
    expect(loadedConversationWorkspace(journeyId, { threadId: "t", journeyId: "other" })).toEqual(journeyWorkspace(journeyId, null));
    expect(loadedConversationWorkspace(journeyId, { threadId: "t", journeyId })).toEqual(journeyWorkspace(journeyId, "t"));
  });

  it("is what the App uses for the claim in flight, the notice and the composer", () => {
    expect(appSource).toContain(
      "const compactionWorkspace = loadedConversationWorkspace(selectedJourney, journeyThreadState.kind === \"ready\" ? journeyThreadState.thread : undefined);",
    );
    expect(appSource).toContain("const compactionInFlight = conversationIsCompacting(compactingConversations, compactionWorkspace);");
    expect(appSource).toContain("const selectedCompactionNotice = compactionNoticeOf(compactionNotices, compactionWorkspace);");
    expect(appSource).not.toContain("conversationIsCompacting(compactingConversations, selectedWorkspace)");
    expect(appSource).not.toContain("compactionNoticeOf(compactionNotices, selectedWorkspace)");
    // CR104's note that the branch already ends in a compaction is the same conversation's.
    expect(appSource.match(/sameJourneyWorkspace\(compactedLeaf, compactionWorkspace\)/g)).toHaveLength(2);
    expect(appSource).not.toContain("sameJourneyWorkspace(compactedLeaf, selectedWorkspace)");
  });

  it("claims the compaction under that same conversation", () => {
    const start = appSource.indexOf("async function compactSelectedConversationNow()");
    const body = appSource.slice(start, appSource.indexOf("async function loadCompleteSegmentHistory()", start));
    expect(body).toContain("const compacted = workspaceOfAuthority(authority);");
    expect(body).toContain("threadId: journeyThreadState.thread.threadId,");
  });
});

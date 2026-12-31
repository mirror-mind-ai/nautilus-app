import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { deriveJourneyActivityInputs } from "../app/journeyActivityInputs";
import { createInitialJourneyRuntimeState } from "../app/journeyRuntimeState";
import { createUnknownPiInvocationOccupancy, type PiInvocationLeaseInspection, type PiInvocationOccupancyState } from "../app/piInvocationOccupancy";
import { groupJourneyActivity } from "../domain/journeyActivity";
import { defaultJourneyPreferenceState, sanitizeJourneyPreferenceState } from "../domain/journeyPreferencePersistence";
import type { FlattenedJourney } from "../domain/journeyRegistry";
import { fixtureJourneyRegistry } from "../fixtures/journeyRegistry";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-006.TS-1: what a Journey's Activity is before a persona joins it. Written first and green on
// the code as it stood, so the stories after it can show that a Journey's rows, groups, marks,
// conversations, recency and rail did not move.

const NOW = Date.parse("2026-12-23T12:00:00Z");
const at = (hoursAgo: number) => new Date(NOW - hoursAgo * 60 * 60_000).toISOString();
const journey = (id: string, breadcrumb: string[] = [id]): FlattenedJourney => ({ id, name: id, breadcrumb, depth: breadcrumb.length - 1 });
const owner = { journeyId: "inside", threadId: "thread-child", generation: 1, mirrorConversationId: "mirror-conv-1" };
const lease = (journeyId: string, threadId: string): PiInvocationLeaseInspection => ({
  authority: {
    schemaVersion: "0.1.0", journeyId, runId: `run-${journeyId}`, turnId: "turn-1", threadId, generation: 1, piSessionId: "pi-session-1",
    mirrorConversationId: "mirror-conv-1", harnessUserMessageId: "harness-user-1", harnessAssistantMessageId: "harness-assistant-1",
  },
  leasePhase: "running", processCapacityState: "running", cancellationState: "none", terminalState: "open",
});
const working = (entries: PiInvocationLeaseInspection[]): PiInvocationOccupancyState => ({
  status: "known", requestId: 1, limit: 4, journeyWorkspaceShare: 3, processCapacityInUse: entries.length, entries, diagnostic: null,
});

/** One Journey in each state Activity knows, read through the one derivation. */
function deriveEveryState() {
  return deriveJourneyActivityInputs({
    journeys: [
      journey("own"), journey("inside", ["Parent", "inside"]), journey("ready"), journey("seen"), journey("interrupted"),
      journey("failed"), journey("held"), journey("compacting"), journey("quiet", ["Parent", "quiet"]),
    ],
    runtimeState: createInitialJourneyRuntimeState(),
    occupancy: working([lease("own", "root-own"), lease("inside", "thread-child")]),
    rootThreadIdOf: (journeyId) => `root-${journeyId}`,
    finishedAttention: { ready: { finishedAt: 1 }, seen: { finishedAt: 1, acknowledgedAt: 2 } },
    compactingJourneyIds: ["compacting"],
    turnOutcomes: { interrupted: "interrupted", failed: "failed" },
    turnOutcomeOwners: {},
    waitingCountOf: (journeyId) => (journeyId === "held" ? 2 : 0),
    pinnedJourneyIds: ["seen"],
    lastWorkedAtByJourneyId: { quiet: at(30), ready: at(1) },
    conversationTitleOf: (journeyId, threadId) => (journeyId === "inside" && threadId === "thread-child" ? "Release notes" : undefined),
    workedConversations: [{ journeyId: "quiet", threadId: "thread-today", title: "Today", lastWorkedAt: at(2) }],
    nowMs: NOW,
  });
}

describe("TS-1: a Journey's Activity row, as it is before personas", () => {
  it("derives each state's row exactly", () => {
    const base = { answerSeen: false, waitingCount: 0, pinned: false, lastWorkedAt: undefined, startedAt: undefined, doing: undefined, context: undefined, conversations: [] };
    expect(deriveEveryState()).toEqual([
      { ...base, id: "own", name: "own", status: "working" },
      {
        ...base, id: "inside", name: "inside", status: "working", context: "Parent",
        inside: { ...owner, title: "Release notes" },
        conversations: [{ journeyId: "inside", threadId: "thread-child", title: "Release notes", status: "working", answerSeen: false }],
      },
      { ...base, id: "ready", name: "ready", status: "finished", lastWorkedAt: at(1) },
      { ...base, id: "seen", name: "seen", status: "finished", answerSeen: true, pinned: true },
      { ...base, id: "interrupted", name: "interrupted", status: "interrupted" },
      { ...base, id: "failed", name: "failed", status: "failed" },
      { ...base, id: "held", name: "held", status: "idle", waitingCount: 2 },
      { ...base, id: "compacting", name: "compacting", status: "working", doing: "Compacting the conversation" },
      {
        // CR430: the one addition, the title of the Conversation worked last.
        ...base, id: "quiet", name: "quiet", status: "idle", context: "Parent", lastWorkedAt: at(30), lastTitle: "Today",
        conversations: [{ journeyId: "quiet", threadId: "thread-today", title: "Today", status: "idle", lastWorkedAt: at(2) }],
      },
    ]);
  });

  it("groups them as before: the pinned first, then Need you, Working and Idle", () => {
    const groups = groupJourneyActivity(deriveEveryState(), ["seen"]);
    expect(groups.map((group) => [group.id, group.rows.map((row) => row.id)])).toEqual([
      ["pinned", ["seen"]],
      ["needs_you", ["failed", "interrupted", "held", "ready"]],
      ["working", ["compacting", "inside", "own"]],
      ["idle", ["quiet"]],
    ]);
  });

  it("draws a Journey's row and its conversation's line as before", () => {
    const rows = deriveEveryState().filter((row) => row.id === "inside" || row.id === "ready");
    const markup = renderToStaticMarkup(
      <JourneyActivityList
        journeys={rows}
        selectedJourneyId="ready"
        relativeTimeNow={NOW}
        renderVisual={(journeyId) => <i data-visual={journeyId} />}
        accentOf={() => "teal"}
        renderStatus={(row) => <i data-status={row.status} />}
        renderConversationStatus={(line) => <i data-line-status={line.status} />}
        onSelect={vi.fn()} onSelectConversation={vi.fn()} onOpenMenu={vi.fn()} onOpenConversationMenu={vi.fn()}
        expandedConversationJourneyIds={new Set<string>()} onToggleConversations={vi.fn()} renderConversations={() => null}
        emptyTitle="No Journeys yet" emptyHint="Create a Journey from the Journeys view."
      />,
    );
    expect(markup).toBe([
      '<div class="journey-activity" aria-label="Journey activity">',
      '<section class="journey-activity-group is-needs_you" aria-label="Need you, 1"><h3 class="journey-activity-heading"><span>Need you</span><span class="journey-activity-count">1</span></h3>',
      '<div class="journey-activity-row is-needs_you accent-teal selected " role="button" tabindex="0" data-journey-id="ready" data-activity-group="needs_you" aria-current="true" aria-haspopup="menu" aria-expanded="false" aria-label="ready, Need you, Finished. Open it to read the answer, 1 h" title="ready — Finished. Open it to read the answer">',
      '<span class="journey-activity-visual" aria-hidden="true"><i data-visual="ready"></i></span><span class="journey-activity-name">ready</span><span class="journey-activity-when">1 h</span><span class="journey-activity-status"><i data-status="finished"></i></span>',
      '<button class="journey-conversation-toggle" type="button" aria-label="Expand conversations for ready" aria-expanded="false" title="Expand conversations"><span aria-hidden="true">⌄</span></button><span class="journey-activity-line">Finished. Open it to read the answer</span></div></section>',
      '<section class="journey-activity-group is-working" aria-label="Working, 1"><h3 class="journey-activity-heading"><span>Working</span><span class="journey-activity-count">1</span></h3>',
      '<div class="journey-activity-row is-working accent-teal   has-conversation-state" role="button" tabindex="0" data-journey-id="inside" data-activity-group="working" aria-haspopup="menu" aria-expanded="false" aria-label="inside, Working, Parent" title="inside — Parent">',
      '<span class="journey-activity-visual" aria-hidden="true"><i data-visual="inside"></i></span><span class="journey-activity-name">inside</span><span class="journey-activity-status"><i data-status="working"></i></span>',
      '<button class="journey-conversation-toggle" type="button" aria-label="Expand conversations for inside" aria-expanded="false" title="Expand conversations"><span aria-hidden="true">⌄</span></button><span class="journey-activity-line">Parent</span></div>',
      '<div class="journey-activity-conversation is-working" role="button" tabindex="0" data-journey-id="inside" data-thread-id="thread-child" aria-label="Release notes, in inside, Working" title="Release notes: Working" aria-haspopup="menu" aria-expanded="false"><span class="journey-activity-conversation-status"><i data-line-status="working"></i></span><span class="journey-activity-conversation-title">Release notes</span><span class="journey-activity-conversation-line">Working</span><span class="journey-activity-conversation-progress" aria-hidden="true"></span></div></section></div>',
    ].join(""));
  });
});

describe("TS-1: what a Journey's turn leaves, and where a persona's goes today", () => {
  it("keeps a Journey's last work and its worked conversations across a relaunch, and drops an unknown Journey's", () => {
    const sanitized = sanitizeJourneyPreferenceState({
      ...defaultJourneyPreferenceState,
      lastWorkedAtByJourneyId: { "vida-criativa": at(1), gone: at(1) },
      workedConversations: [
        { journeyId: "vida-criativa", threadId: "t1", lastWorkedAt: at(1) },
        { journeyId: "gone", threadId: "t2", lastWorkedAt: at(1) },
      ],
    }, fixtureJourneyRegistry);
    expect(sanitized.lastWorkedAtByJourneyId).toEqual({ "vida-criativa": at(1) });
    expect(sanitized.workedConversations).toEqual([{ journeyId: "vida-criativa", threadId: "t1", lastWorkedAt: at(1) }]);
  });

  it("records a Journey's turn in its recency and follows it in the list", () => {
    const record = appSource.slice(appSource.indexOf("function recordAdmittedJourneyActivity"), appSource.indexOf("async function generatePacket"));
    expect(record).toContain("setLastWorkedAtByJourneyId((current) => recordJourneyLastWorked(current, ownerJourneyId, admittedAt));");
    expect(record).toContain("setJourneyPreferences((preferences) => markJourneyRecent(preferences, ownerJourneyId));");
    expect(record).toContain("followRecentJourneyAdmission(");
  });

  // The finding TS-1 was asked for. The state Activity reads is the frontend's, kept by subject key, so it is
  // read here on the send path: a persona's turn runs through the same path as a Journey's, under its key.
  it("keeps a turn's state under its owner's key with no persona guard, and shows Activity when a turn is sent", () => {
    const send = appSource.slice(appSource.indexOf("async function generatePacket"), appSource.indexOf("// CR259: a queue still on its way when the turn ends"));
    expect(send).toContain('if (mode === "live" && !queued && !pocket) setSidebarView("activity");');
    expect(send).toContain('dispatchJourneyFinishedAttention({ type: "run_started", journeyId: ownerJourneyId });');
    expect(send).toContain('type: "run_finished",\n        journeyId: ownerJourneyId,');
    expect(send).toContain('dispatchJourneyRuntime({\n      type: "register",');
    expect(send).not.toMatch(/personaOfSubject\(ownerJourneyId\)\) (return|continue)/);
    // The place's header reads the same derivation under the persona's key.
    expect(appSource).toContain("const selectedAgentStatus = deriveJourneyAgentStatus({\n    runtimePhase: selectedJourneyWork?.phase,\n    finishedAttention: journeyFinishedAttention[selectedJourney],");
  });

  it("drops a persona's key where the stories have to change it", () => {
    // US-2 lifted the first: a persona's last work is kept under its key, still outside the Journeys' recency.
    expect(appSource).not.toContain("function recordAdmittedJourneyActivity(ownerJourneyId: string, admittedAt: string) {\n    if (personaOfSubject(ownerJourneyId)) return;");
    // US-1 lifted the third: Activity's rows were derived from the Journeys alone.
    expect(appSource).not.toContain("journeys={deriveJourneyActivityInputs({\n              journeys: journeySearch.trim()");
    expect(appSource).toContain('const personasShown = sidebarView === "personas" && !sidebarCompact;');
  });

  it("keeps the collapsed rail a Journey rail on the Activity and Journeys tabs", () => {
    expect(appSource).toContain('const activityShown = sidebarView === "activity" && !sidebarCompact;');
    expect(appSource).toContain('const journeysShown = sidebarView === "journeys" && !sidebarCompact;');
    expect(appSource).toContain('${activityShown ? "is-replaced-by-activity" : ""}');
    expect(appSource).toContain('${journeyCardsShown ? "is-replaced-by-list" : ""}');
  });
});

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { PersonaAvatar } from "../app/PersonaSidebarSection";
import { deriveJourneyActivityInputs } from "../app/journeyActivityInputs";
import { createInitialJourneyRuntimeState } from "../app/journeyRuntimeState";
import { createUnknownPiInvocationOccupancy, type PiInvocationLeaseInspection, type PiInvocationOccupancyState } from "../app/piInvocationOccupancy";
import {
  activityRowsShown,
  groupJourneyActivity,
  personaHasActivityToReport,
  type JourneyActivityInput,
} from "../domain/journeyActivity";
import type { FlattenedJourney } from "../domain/journeyRegistry";
import appSource from "../app/App.tsx?raw";

// CV-015.DS-006.US-1: a turn in a persona's conversation moved the sidebar to Activity (CR290), where the
// persona had no row, because Activity was built from the Journey registry alone. A persona with something
// to report is now a row there, derived by the one derivation a Journey's row comes from (D2), and a
// persona with nothing running and nothing worked in the last day is not (D1, the Navigator's choice).

const NOW = Date.parse("2026-12-23T12:00:00Z");
const at = (hoursAgo: number) => new Date(NOW - hoursAgo * 60 * 60_000).toISOString();
const STRATEGIST = "persona--strategist";
const journey = (id: string): FlattenedJourney => ({ id, name: id, breadcrumb: [id], depth: 0 });
const lease = (journeyId: string, threadId: string): PiInvocationLeaseInspection => ({
  authority: {
    schemaVersion: "0.1.0", journeyId, runId: `run-${threadId}`, turnId: "turn-1", threadId, generation: 1, piSessionId: "pi-session-1",
    mirrorConversationId: "mirror-conv-1", harnessUserMessageId: "harness-user-1", harnessAssistantMessageId: "harness-assistant-1",
  },
  leasePhase: "running", processCapacityState: "running", cancellationState: "none", terminalState: "open",
});
const working = (entries: PiInvocationLeaseInspection[]): PiInvocationOccupancyState => ({
  status: "known", requestId: 1, limit: 4, journeyWorkspaceShare: 3, processCapacityInUse: entries.length, entries, diagnostic: null,
});
const derive = (patch: Partial<Parameters<typeof deriveJourneyActivityInputs>[0]> = {}) => deriveJourneyActivityInputs({
  journeys: [journey("a")],
  personas: [{ key: STRATEGIST, name: "Strategist" }, { key: "persona--writer", name: "Writer" }],
  runtimeState: createInitialJourneyRuntimeState(),
  occupancy: createUnknownPiInvocationOccupancy(),
  rootThreadIdOf: (key) => `root-${key}`,
  finishedAttention: {},
  compactingJourneyIds: [],
  turnOutcomes: {},
  turnOutcomeOwners: {},
  waitingCountOf: () => 0,
  pinnedJourneyIds: [],
  lastWorkedAtByJourneyId: {},
  conversationTitleOf: (key, threadId) => (key === STRATEGIST && threadId === "thread-c2" ? "Conversation 2" : undefined),
  workedConversations: [],
  nowMs: NOW,
  ...patch,
});
const row = (id: string, patch: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({
  id, name: id, status: "idle", waitingCount: 0, pinned: false, persona: true, ...patch,
});

describe("US-1: a persona's row comes from the derivation a Journey's comes from", () => {
  it("gives a persona at work in its own conversation a Working row, said to be a persona", () => {
    const rows = derive({ occupancy: working([lease(STRATEGIST, `root-${STRATEGIST}`)]) });
    expect(rows.map((entry) => entry.id)).toEqual(["a", STRATEGIST, "persona--writer"]);
    expect(rows[1]).toEqual({
      id: STRATEGIST, name: "Strategist", persona: true, status: "working", answerSeen: false, waitingCount: 0, pinned: false,
      lastWorkedAt: undefined, startedAt: undefined, doing: undefined, context: "Persona", conversations: [],
    });
    expect(rows[2].status).toBe("idle");
  });

  it("puts a turn in one of its specific conversations on that conversation's line under the persona's row", () => {
    const [, strategist] = derive({ occupancy: working([lease(STRATEGIST, "thread-c2")]) });
    expect(strategist.status).toBe("working");
    expect(strategist.conversations).toEqual([{ journeyId: STRATEGIST, threadId: "thread-c2", title: "Conversation 2", status: "working", answerSeen: false }]);
  });

  it("reads Ready, the answer opened, an interruption and a failure under the persona's key as a Journey's", () => {
    const [, ready] = derive({ finishedAttention: { [STRATEGIST]: { finishedAt: 1 } } });
    expect([ready.status, ready.answerSeen]).toEqual(["finished", false]);
    const [, seen] = derive({ finishedAttention: { [STRATEGIST]: { finishedAt: 1, acknowledgedAt: 2 } } });
    expect([seen.status, seen.answerSeen]).toEqual(["finished", true]);
    const [, interrupted] = derive({ turnOutcomes: { [STRATEGIST]: "interrupted" } });
    expect(interrupted.status).toBe("interrupted");
    const [, failed] = derive({ turnOutcomes: { [STRATEGIST]: "failed" } });
    expect(failed.status).toBe("failed");
  });

  it("changes nothing of a Journey's row when personas are read beside it", () => {
    const withPersonas = derive({ occupancy: working([lease("a", "root-a"), lease(STRATEGIST, "thread-c2")]) });
    const without = derive({ personas: [], occupancy: working([lease("a", "root-a"), lease(STRATEGIST, "thread-c2")]) });
    expect(withPersonas[0]).toStrictEqual(without[0]);
    expect(without).toHaveLength(1);
    expect("persona" in without[0]).toBe(false);
  });
});

describe("US-1 (D1): which personas Activity shows", () => {
  it("shows a persona with a turn running, an answer not opened, a failure, an interruption or a message held", () => {
    for (const patch of [
      { status: "working" }, { status: "finishing" }, { status: "finished" }, { status: "failed" }, { status: "interrupted" }, { waitingCount: 1 },
    ] as Partial<JourneyActivityInput>[]) {
      expect(personaHasActivityToReport(row("p", patch), NOW)).toBe(true);
    }
  });

  it("shows a persona worked in the last day, in its own conversation or another, and not one worked longer ago", () => {
    expect(personaHasActivityToReport(row("p", { status: "finished", answerSeen: true, lastWorkedAt: at(2) }), NOW)).toBe(true);
    expect(personaHasActivityToReport(row("p", { lastWorkedAt: at(23) }), NOW)).toBe(true);
    expect(personaHasActivityToReport(row("p", { conversations: [{ journeyId: "p", threadId: "t", status: "idle", lastWorkedAt: at(3) }] }), NOW)).toBe(true);
    expect(personaHasActivityToReport(row("p", { lastWorkedAt: at(30) }), NOW)).toBe(false);
    expect(personaHasActivityToReport(row("p"), NOW)).toBe(false);
  });

  it("keeps every Journey, idle or not, and drops only the personas with nothing to report", () => {
    const rows = [row("idle-journey", { persona: undefined }), row("quiet-persona"), row("busy-persona", { status: "working" })];
    delete rows[0].persona;
    expect(activityRowsShown(rows, NOW).map((entry) => entry.id)).toEqual(["idle-journey", "busy-persona"]);
  });

  it("groups a persona among the Journeys by its state, never in a block of its own", () => {
    const groups = groupJourneyActivity([
      row("j", { status: "working", startedAt: at(1) }), row(STRATEGIST, { name: "Strategist", status: "working", startedAt: at(2) }),
      row("persona--coach", { name: "Coach", status: "finished" }),
    ]);
    expect(groups.map((group) => [group.id, group.rows.map((entry) => entry.id)])).toEqual([
      ["needs_you", ["persona--coach"]],
      ["working", [STRATEGIST, "j"]],
    ]);
  });
});

describe("US-1: the persona's row, drawn", () => {
  const render = (journeys: JourneyActivityInput[], unavailable?: (row: JourneyActivityInput) => string | undefined) => renderToStaticMarkup(
    <JourneyActivityList
      journeys={journeys}
      selectedJourneyId={STRATEGIST}
      relativeTimeNow={NOW}
      renderVisual={(id) => <i data-visual={id} />}
      accentOf={() => "teal"}
      renderStatus={(entry) => <i data-status={entry.status} />}
      renderConversationStatus={() => null}
      onSelect={vi.fn()} onSelectConversation={vi.fn()} onOpenMenu={vi.fn()} onOpenConversationMenu={vi.fn()}
      expandedConversationJourneyIds={new Set<string>()} onToggleConversations={vi.fn()} renderConversations={() => null}
      {...(unavailable ? { conversationsUnavailableTitle: unavailable } : {})}
      emptyTitle="No Journeys yet" emptyHint="Create a Journey from the Journeys view."
    />,
  );

  it("marks the row as a persona's and says Persona where a Journey says its parents", () => {
    const markup = render([row(STRATEGIST, { name: "Strategist", context: "Persona", lastWorkedAt: at(1) })]);
    expect(markup).toContain('class="journey-activity-row is-idle accent-teal selected  is-persona"');
    expect(markup).toContain('aria-label="Strategist, Idle, Persona, 1 h"');
    expect(markup).toContain('<span class="journey-activity-line">Persona</span>');
  });

  it("shuts the disclosure of a persona whose desk is not set up, with the hint the Personas tab gives", () => {
    const markup = render([row("persona--writer", { name: "Writer", context: "Persona", status: "working" })], (entry) => `Set up ${entry.name}'s desk to give it more conversations.`);
    expect(markup).toMatch(/<button class="journey-conversation-toggle" type="button" disabled="" aria-label="Expand conversations for Writer" aria-expanded="false" title="Set up Writer&#x27;s desk to give it more conversations.">/);
    const open = render([row("persona--writer", { name: "Writer", status: "working" })], () => undefined);
    expect(open).not.toContain("disabled");
  });

  it("draws the persona's image, or its glyph, in its own colour", () => {
    expect(renderToStaticMarkup(<PersonaAvatar personaId="strategist" />)).toMatch(/^<span class="persona-sidebar-avatar" style="--persona-hue:\d+;--persona-light:[^"]+" aria-hidden="true">◇<\/span>$/);
    expect(renderToStaticMarkup(<PersonaAvatar personaId="strategist" image="data:image/png;base64,AA" />)).toContain('class="persona-sidebar-avatar has-image"');
  });
});

describe("US-1: how the app wires a persona into Activity", () => {
  const activity = appSource.slice(appSource.indexOf("{activityShown || journeyCardsShown ? ("), appSource.indexOf("{personasShown ? ("));

  it("reads the personas, filtered by the sidebar's search, into Activity and not into the Journeys tab's list", () => {
    expect(appSource).toContain("filterPersonaList(personaListReading.personas, journeySearch)");
    expect(activity).toContain("journeys={activityRowsShown(sidebarActivityInputs(");
    expect(activity).toContain("activityShown ? activityPersonas : []");
  });

  it("leads a persona's row to its own conversation and opens the persona's menu on it", () => {
    expect(activity).toContain("const personaId = personaOfSubject(journey.id);");
    expect(activity).toContain("if (personaId) selectPersonaConversation(personaId);");
    expect(activity).toContain("onOpenMenu={openActivityRowMenu}");
    const menu = appSource.slice(appSource.indexOf("function openActivityRowMenu"), appSource.indexOf("function openActivityRowMenu") + 900);
    expect(menu).toContain("if (personaId) openPersonaRowMenu(personaId, trigger, x, y);");
    expect(menu).toContain("else openJourneyItemMenu(journeyId, trigger, x, y);");
    const personaMenu = appSource.slice(appSource.indexOf("function openPersonaRowMenu"), appSource.indexOf("function openActivityRowMenu"));
    expect(personaMenu).toContain("setPersonaMenu({ personaId, x, y });");
  });

  it("draws a persona's own mark, its desk's rule for more conversations, and its name in its conversations' list", () => {
    expect(activity).toContain("<PersonaAvatar personaId={personaId}");
    expect(activity).toContain("conversationsUnavailableTitle={(row) => {");
    expect(activity).toContain("personaHasDesk(personaDesks[personaId])");
    expect(activity).toContain("activityRowName(journeyId)");
  });

  it("leaves the persona's screen when a way into one of its conversations is taken", () => {
    const navigate = appSource.slice(appSource.indexOf("async function navigateToJourneyWorkOwner"), appSource.indexOf("function requestBlankDesktopConversation"));
    expect(navigate).toContain("if (personaOfSubject(owner.journeyId)) setOpenPersonaId(null);");
    expect(appSource).toContain('unavailableReason={personaOfSubject(line.journeyId) ? "This conversation is not in the persona\'s loaded list yet. Open the persona once." : "This conversation is not in the Journey\'s loaded list yet. Open the Journey once."}');
  });
});

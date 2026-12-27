// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JourneyActivityList } from "../app/JourneyActivityList";
import { deriveJourneyActivityInputs } from "../app/journeyActivityInputs";
import { createInitialJourneyRuntimeState } from "../app/journeyRuntimeState";
import { createUnknownPiInvocationOccupancy } from "../app/piInvocationOccupancy";
import { activityLine, type JourneyActivityInput } from "../domain/journeyActivity";
import type { FlattenedJourney } from "../domain/journeyRegistry";

// CR430, phase 1: in the Activity list a persona is a circle and a Journey a rounded square, each with its own glyph on the
// line under the name; the line is the title of the Conversation the last turn was in, where the app knows it.

const presentationCss: string = readFileSync(new URL("../styles/presentation.css", import.meta.url), "utf8");
const appCss: string = readFileSync(new URL("../styles/app.css", import.meta.url), "utf8");

const NOW = Date.parse("2026-12-27T12:00:00Z");
const at = (hoursAgo: number) => new Date(NOW - hoursAgo * 60 * 60_000).toISOString();
const journey = (id: string): FlattenedJourney => ({ id, name: id, breadcrumb: [id], depth: 0 });
const row = (patch: Partial<JourneyActivityInput> = {}): JourneyActivityInput => ({
  id: "a", name: "a", status: "idle", waitingCount: 0, pinned: false, ...patch,
});
const derive = (patch: Partial<Parameters<typeof deriveJourneyActivityInputs>[0]> = {}) => deriveJourneyActivityInputs({
  journeys: [journey("a")],
  runtimeState: createInitialJourneyRuntimeState(),
  occupancy: createUnknownPiInvocationOccupancy(),
  rootThreadIdOf: (id) => `root-${id}`,
  finishedAttention: {},
  compactingJourneyIds: [],
  turnOutcomes: {},
  turnOutcomeOwners: {},
  waitingCountOf: () => 0,
  pinnedJourneyIds: [],
  lastWorkedAtByJourneyId: {},
  conversationTitleOf: () => undefined,
  workedConversations: [],
  nowMs: NOW,
  ...patch,
});

describe("the line says the title of the last Conversation", () => {
  it("shows the title of a finished answer, which the group and the mark already say is ready", () => {
    expect(activityLine(row({ status: "finished", lastTitle: "Outline of the April launch" }))).toBe("Outline of the April launch");
  });

  it("shows the title with Done: on a row at rest, where the chip is a time", () => {
    expect(activityLine(row({ lastWorkedAt: at(3), lastTitle: "Outline of the April launch" }))).toBe("Done: Outline of the April launch");
    expect(activityLine(row({ status: "finished", answerSeen: true, lastWorkedAt: at(3), lastTitle: "Outline" }))).toBe("Done: Outline");
  });

  it("keeps the sentence for a turn that failed or was interrupted, which a mark alone does not say", () => {
    expect(activityLine(row({ status: "failed", lastTitle: "Outline" }))).toBe("The last turn failed");
    expect(activityLine(row({ status: "interrupted", lastTitle: "Outline" }))).toBe("The last turn was interrupted");
  });

  it("keeps what the row did: the live operation and the messages held", () => {
    expect(activityLine(row({ status: "working", doing: "bash npm test", lastTitle: "Outline" }))).toBe("bash npm test");
    expect(activityLine(row({ waitingCount: 2, lastTitle: "Outline" }))).toBe("2 messages waiting to be sent");
  });

  it("falls back to today's line when no title is known", () => {
    expect(activityLine(row({ status: "finished" }))).toBe("Finished. Open it to read the answer");
    expect(activityLine(row({ context: "Azure / Phidelis" }))).toBe("Azure / Phidelis");
    expect(activityLine(row({ persona: true, context: "Persona" }))).toBe("Persona");
    expect(activityLine(row())).toBeUndefined();
  });
});

describe("lastTitle is the title of the Conversation the last turn was sent in", () => {
  const worked = (threadId: string, hoursAgo: number, title?: string) => ({ journeyId: "a", threadId, lastWorkedAt: at(hoursAgo), ...(title ? { title } : {}) });

  it("takes the most recently worked Conversation, its catalog title before the one kept with the turn", () => {
    const [a] = derive({
      lastWorkedAtByJourneyId: { a: at(1) },
      workedConversations: [worked("t-new", 1, "Kept title"), worked("t-old", 5, "Older")],
      conversationTitleOf: (_id, threadId) => (threadId === "t-new" ? "Catalog title" : undefined),
    });
    expect(a?.lastTitle).toBe("Catalog title");
    const [b] = derive({ lastWorkedAtByJourneyId: { a: at(1) }, workedConversations: [worked("t-new", 1, "Kept title")] });
    expect(b?.lastTitle).toBe("Kept title");
  });

  it("is none when a newer turn was sent where no title is kept, the Journey's own Conversation, so the title is never of the wrong one", () => {
    const [a] = derive({ lastWorkedAtByJourneyId: { a: at(0.5) }, workedConversations: [worked("t-old", 5, "Older")] });
    expect(a?.lastTitle).toBeUndefined();
  });

  it("is none when the Conversation has no title, and for a Journey never worked", () => {
    expect(derive({ lastWorkedAtByJourneyId: { a: at(1) }, workedConversations: [worked("t", 1)] })[0]?.lastTitle).toBeUndefined();
    expect(derive()[0]?.lastTitle).toBeUndefined();
  });

  it("is derived for a persona too, by the same code", () => {
    const key = "persona--coach";
    const [, persona] = derive({
      personas: [{ key, name: "Coach" }],
      lastWorkedAtByJourneyId: { [key]: at(2) },
      workedConversations: [{ journeyId: key, threadId: "t", title: "Weekly review", lastWorkedAt: at(2) }],
    });
    expect(persona?.lastTitle).toBe("Weekly review");
  });
});

const list = (journeys: JourneyActivityInput[], personaHueOf?: (id: string) => number | undefined) => renderToStaticMarkup(
  <JourneyActivityList
    journeys={journeys}
    selectedJourneyId=""
    relativeTimeNow={NOW}
    renderVisual={() => null}
    accentOf={() => "teal"}
    renderStatus={() => null}
    renderConversationStatus={() => null}
    onSelect={() => undefined}
    onSelectConversation={() => undefined}
    onOpenMenu={() => undefined}
    onOpenConversationMenu={() => undefined}
    expandedConversationJourneyIds={new Set()}
    onToggleConversations={() => undefined}
    renderConversations={() => null}
    emptyTitle="Nothing"
    emptyHint="Nothing"
    {...(personaHueOf ? { personaHueOf } : {})}
  />,
);

describe("a persona's row carries its hue, for its glyph and its edge", () => {
  it("sets --persona-hue on a persona's row only", () => {
    const html = list([
      row({ id: "persona--coach", name: "Coach", persona: true, context: "Persona" }),
      row({ id: "a", name: "a", context: "Azure" }),
    ], (id) => (id === "persona--coach" ? 200 : undefined));
    const openingTag = (id: string) => html.match(new RegExp(`<div class="journey-activity-row[^>]*data-journey-id="${id}"[^>]*>`))?.[0] ?? "";
    expect(openingTag("persona--coach")).toContain("--persona-hue:200");
    expect(openingTag("a")).not.toContain("--persona-hue");
    expect(openingTag("a")).not.toBe("");
  });
});

describe("the shapes and the glyphs are drawn by the stylesheets", () => {
  it("makes a persona's tile a circle in the Activity list, at the compact density too, and on the rail", () => {
    expect(presentationCss).toMatch(/\.journey-activity-visual \.persona-sidebar-avatar\s*\{[^}]*border-radius:\s*50%/);
    expect(presentationCss).toMatch(/\[data-application-layout="compact"\] \.journey-activity-visual \.persona-sidebar-avatar\s*\{[^}]*border-radius:\s*50%/);
    expect(appCss).toMatch(/\.persona-rail-tile \.persona-sidebar-avatar\s*\{[^}]*border-radius:\s*50%/);
  });

  it("puts a glyph before the line, a person for a persona and a wave arrow for a Journey, both SVG masks", () => {
    expect(presentationCss).toMatch(/\.journey-activity-line::before\s*\{[^}]*mask:\s*url\("data:image\/svg\+xml/);
    expect(presentationCss).toMatch(/\.journey-activity-row\.is-persona \.journey-activity-line::before\s*\{[^}]*mask:\s*url\("data:image\/svg\+xml/);
    expect(presentationCss).toMatch(/\.journey-activity-row\.is-persona \.journey-activity-line\s*\{[^}]*font-style:\s*italic/);
  });
});

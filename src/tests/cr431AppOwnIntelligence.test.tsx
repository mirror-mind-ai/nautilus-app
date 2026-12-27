// @ts-expect-error Vitest runs in Node; production code has no Node dependency.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppIntelligencePanel } from "../app/AppIntelligencePanel";
import { FocusedConversationSidebar } from "../app/FocusedConversationSidebar";
import { deriveJourneyActivityInputs } from "../app/journeyActivityInputs";
import { createInitialJourneyRuntimeState } from "../app/journeyRuntimeState";
import { createUnknownPiInvocationOccupancy } from "../app/piInvocationOccupancy";
import { activityLine, type JourneyActivityInput } from "../domain/journeyActivity";
import {
  createPersistedJourneyPreferences,
  defaultJourneyPreferenceState,
  parsePersistedJourneyPreferences,
  sanitizeJourneyPreferenceState,
} from "../domain/journeyPreferencePersistence";
import type { FlattenedJourney, JourneyRegistry } from "../domain/journeyRegistry";
import {
  currentTurnPhrase,
  emptyFinalAnswer,
  finalAnswerOf,
  parseTurnPhrases,
  recordTurnPhrase,
  reduceFinalAnswer,
  sanitizeTurnPhrases,
} from "../domain/turnPhrase";
import {
  conversationPhraseOf,
  parseWorkedConversations,
  recordConversationPhrase,
  recordWorkedConversation,
} from "../domain/workedConversations";
import type { ConversationCatalogEntry } from "../domain/conversationSpaces";

// CR431: the app calls a model of its own for what its own screens need, and the first use is CR430's phase 3, a short
// phrase of what the last turn did, on the Activity line. The Navigator, 2026-12-27: only the agent's final answer, the
// one that sums up what it did in the turn, is sent; comments, thinking and tools are not. The turns already leave the
// machine; the difference is that this one goes to OpenRouter's API, and privacy.md and the manual say so.

const unescape = (html: string): string => html.replaceAll("&#x27;", "'");
const read = (path: string): string => readFileSync(new URL(path, import.meta.url), "utf8");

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

describe("only the final answer is what the app sends", () => {
  const run = (events: Parameters<typeof reduceFinalAnswer>[1][]) => finalAnswerOf(events.reduce(reduceFinalAnswer, emptyFinalAnswer));
  const text = (content: string) => ({ type: "message_delta" as const, content });
  const end = { type: "agent_comment_boundary" as const };

  it("keeps the last message and nothing of the comments before it", () => {
    expect(run([text("Let me read the file first."), end, text("Now the tests."), end, text("I fixed the parser "), text("and the suite passes.")]))
      .toBe("I fixed the parser and the suite passes.");
  });

  it("still has the last message when Pi closes it with a boundary, as it does at the end of every message", () => {
    expect(run([text("Let me read the file first."), end, text("I fixed the parser."), end])).toBe("I fixed the parser.");
    expect(run([text("Only message."), end, end])).toBe("Only message.");
  });

  it("takes no thinking and no tool into it", () => {
    expect(run([
      { type: "reasoning_summary_delta", content: "thinking about it" },
      text("Done."),
      { type: "raw_output", content: "tool output" },
      { type: "operation_update", operation: { id: "1", kind: "tool", name: "bash", status: "completed" } },
    ] as Parameters<typeof reduceFinalAnswer>[1][])).toBe("Done.");
  });

  it("is empty for a turn that said nothing", () => {
    expect(run([end])).toBe("");
  });
});

describe("a phrase belongs to the turn it was written for", () => {
  it("is kept by subject with the instant its turn was sent, and an older turn's never replaces a newer one's", () => {
    const first = recordTurnPhrase({}, "a", "Fixed the parser", at(2));
    const second = recordTurnPhrase(first, "a", "Ran the release", at(1));
    expect(second.a).toEqual({ phrase: "Ran the release", turnAt: at(1) });
    expect(recordTurnPhrase(second, "a", "Late answer of an older turn", at(2)).a?.phrase).toBe("Ran the release");
  });

  it("is said only while its turn is the last one sent", () => {
    const phrases = recordTurnPhrase({}, "a", "Fixed the parser", at(2));
    expect(currentTurnPhrase(phrases, "a", at(2))).toBe("Fixed the parser");
    expect(currentTurnPhrase(phrases, "a", at(1))).toBeUndefined();
    expect(currentTurnPhrase(phrases, "a", undefined)).toBeUndefined();
    expect(currentTurnPhrase(phrases, "b", at(2))).toBeUndefined();
  });

  it("reads back what it can from the preferences, drops what it cannot, and forgets a deleted Journey", () => {
    expect(parseTurnPhrases({ a: { phrase: "Fixed it", turnAt: at(1) }, b: { phrase: 3 }, c: "x", d: { phrase: "", turnAt: at(1) } }))
      .toEqual({ a: { phrase: "Fixed it", turnAt: at(1) } });
    expect(parseTurnPhrases("nonsense")).toEqual({});
    const kept = sanitizeTurnPhrases(
      { a: { phrase: "Fixed it", turnAt: at(1) }, gone: { phrase: "Old", turnAt: at(1) }, "persona--coach": { phrase: "Planned the week", turnAt: at(1) } },
      (subject) => subject !== "gone",
    );
    expect(Object.keys(kept)).toEqual(["a", "persona--coach"]);
  });

  it("survives a relaunch through the preferences file", () => {
    const saved = createPersistedJourneyPreferences({
      ...defaultJourneyPreferenceState,
      lastWorkedAtByJourneyId: { a: at(1) },
      turnPhrases: { a: { phrase: "Fixed the parser", turnAt: at(1) }, gone: { phrase: "Old", turnAt: at(1) } },
    });
    const parsed = parsePersistedJourneyPreferences(JSON.parse(JSON.stringify(saved)));
    expect(parsed?.preferences.turnPhrases?.a).toEqual({ phrase: "Fixed the parser", turnAt: at(1) });
    const registry: JourneyRegistry = { schemaVersion: "0.2.0", source: "fixture", syncedAt: at(0), roots: [{ id: "a", name: "a", children: [] } as unknown as JourneyRegistry["roots"][number]] };
    expect(sanitizeJourneyPreferenceState(parsed!.preferences, registry).turnPhrases).toEqual({ a: { phrase: "Fixed the parser", turnAt: at(1) } });
  });
});

describe("the Activity line says the phrase of the last turn", () => {
  it("puts the phrase on the row when it is of the last turn sent, and not when a newer turn has none yet", () => {
    const phrases = recordTurnPhrase({}, "a", "Fixed the parser", at(2));
    expect(derive({ lastWorkedAtByJourneyId: { a: at(2) }, turnPhrases: phrases })[0]?.lastPhrase).toBe("Fixed the parser");
    expect(derive({ lastWorkedAtByJourneyId: { a: at(1) }, turnPhrases: phrases })[0]?.lastPhrase).toBeUndefined();
  });

  it("gives a persona its phrase as a Journey has it", () => {
    const phrases = recordTurnPhrase({}, "persona--coach", "Planned the week", at(1));
    const rows = derive({ journeys: [], personas: [{ key: "persona--coach", name: "Coach" }], lastWorkedAtByJourneyId: { "persona--coach": at(1) }, turnPhrases: phrases });
    expect(rows[0]?.lastPhrase).toBe("Planned the week");
  });

  it("says the phrase bare, in its own language, before the title, at rest and with an answer waiting", () => {
    expect(activityLine(row({ lastWorkedAt: at(3), lastPhrase: "Corrigiu o parser", lastTitle: "Outline" }))).toBe("Corrigiu o parser");
    expect(activityLine(row({ status: "finished", lastPhrase: "Corrigiu o parser", lastTitle: "Outline" }))).toBe("Corrigiu o parser");
    expect(activityLine(row({ status: "finished", lastPhrase: "Corrigiu o parser" }))).toBe("Corrigiu o parser");
  });

  it("falls back to the title, then to what the line said before, with no phrase", () => {
    expect(activityLine(row({ lastWorkedAt: at(3), lastTitle: "Outline" }))).toBe("Done: Outline");
    expect(activityLine(row({ context: "Azure / Phidelis" }))).toBe("Azure / Phidelis");
  });

  it("keeps what a row is doing, its held messages and a failure above the phrase", () => {
    expect(activityLine(row({ status: "working", doing: "bash npm test", lastPhrase: "Fixed it" }))).toBe("bash npm test");
    expect(activityLine(row({ waitingCount: 2, lastPhrase: "Fixed it" }))).toBe("2 messages waiting to be sent");
    expect(activityLine(row({ status: "failed", lastPhrase: "Fixed it" }))).toBe("The last turn failed");
  });
});

describe("a conversation inside a Journey or a persona says the phrase of its last turn", () => {
  const thread = { journeyId: "a", threadId: "t1", title: "Desktop" };
  const worked = recordWorkedConversation([], thread, at(1));

  it("keeps the phrase on the conversation's record while that turn is its last, and loses it when a new turn is sent there", () => {
    const phrased = recordConversationPhrase(worked, thread, "Listed the Downloads folder", at(1));
    expect(conversationPhraseOf(phrased, "a", "t1")).toBe("Listed the Downloads folder");
    expect(conversationPhraseOf(phrased, "a", "t2")).toBeUndefined();
    // A phrase of an older turn, arriving after a newer one was sent, is not taken.
    expect(recordConversationPhrase(worked, thread, "Old", at(2))).toBe(worked);
    // The Journey's own conversation is not on the record, so nothing is kept for it here.
    expect(recordConversationPhrase(worked, { journeyId: "a", threadId: "root" }, "Root", at(1))).toBe(worked);
    const next = recordWorkedConversation(phrased, thread, at(0));
    expect(conversationPhraseOf(next, "a", "t1")).toBeUndefined();
  });

  it("reads the phrase back from the preferences and drops a bad one alone", () => {
    const saved = JSON.parse(JSON.stringify(recordConversationPhrase(worked, thread, "Read the file", at(1))));
    expect(conversationPhraseOf(parseWorkedConversations(saved) ?? [], "a", "t1")).toBe("Read the file");
    const bad = parseWorkedConversations([{ ...saved[0], phrase: 7 }]);
    expect(bad).toHaveLength(1);
    expect(conversationPhraseOf(bad ?? [], "a", "t1")).toBeUndefined();
  });

  const entry = (threadId: string, messageCount: number): ConversationCatalogEntry => ({
    kind: "desktop_conversation", conversationId: `c-${threadId}`, threadId, title: `Title ${threadId}`,
    updatedAt: at(1), messageCount, availability: "ready",
    authority: {} as Extract<ConversationCatalogEntry, { kind: "desktop_conversation" }>["authority"],
  });
  const list = (phraseOf: (threadId: string) => string | undefined) => unescape(renderToStaticMarkup(<FocusedConversationSidebar
    journeyId="a" journeyName="a" hiddenConversations={{}} onHideConversation={() => undefined} onRevealConversation={() => undefined}
    onRevealAllConversations={() => undefined} onHideEveryOtherConversation={() => undefined} hideMirrorHistory={false}
    onToggleMirrorHistoryFilter={() => undefined} entries={[entry("t1", 10), entry("t2", 4), entry("t3", 0)]} status="ready"
    onCreateConversation={() => undefined} onSelectEntry={() => undefined} onContinueMirror={() => undefined}
    onOpenMirrorTerminal={() => undefined} onRenameConversation={() => undefined} onDeleteDesktop={() => undefined}
    phraseOf={phraseOf}
  />));

  it("says the phrase under the title in place of the kind and the count of messages", () => {
    const html = list((threadId) => threadId === "t1" ? "Listou a pasta Downloads" : undefined);
    expect(html).toContain("Listou a pasta Downloads");
    expect(html).not.toContain("Desktop ·");
    expect(html).not.toContain("messages");
    expect(html).toContain("Not started");
  });
});

describe("the list says each thing once and marks only what is selected (the Navigator, 2026-12-27)", () => {
  it("has no glyph before an app Conversation and keeps the Mirror history one", () => {
    const sidebar = read("../app/FocusedConversationSidebar.tsx");
    expect(sidebar).not.toContain('"◆"');
    expect(sidebar).toContain('entry.kind === "mirror_history" ? <span className="focused-conversation-icon"');
    expect(read("../styles/app.css")).toContain(".focused-conversation-entry.desktop_conversation { grid-template-columns: minmax(0, 1fr) auto; }");
  });

  it("puts the bar on the selected row, persona or Journey, and on the selected Conversation, and on nothing unselected", () => {
    const css = read("../styles/presentation.css");
    expect(css).not.toMatch(/\.journey-activity-row\.is-persona \{\s*box-shadow/);
    expect(css).toMatch(/\.journey-activity-row\.selected \{[^}]*box-shadow: inset 2px 0 0/);
    expect(css).toMatch(/\.journey-activity-row\.is-persona\.selected \{[^}]*box-shadow: inset 2px 0 0/);
    expect(css).toMatch(/\.journey-activity-conversation\.selected \{[^}]*box-shadow: inset 2px 0 0/);
  });

  it("does not say on the row the phrase of a turn sent in one of its Conversations", () => {
    const base = {
      journeys: [journey("a")], personas: [], runtimeState: createInitialJourneyRuntimeState(), occupancy: createUnknownPiInvocationOccupancy(),
      rootThreadIdOf: () => "root", compactingJourneyIds: [], turnOutcomes: {}, turnOutcomeOwners: {}, waitingCountOf: () => 0,
      pinnedJourneyIds: [], finishedAttention: {}, lastWorkedAtByJourneyId: { a: at(1) }, conversationTitleOf: () => undefined, nowMs: NOW,
      turnPhrases: { a: { phrase: "Listed the folder", turnAt: at(1) } },
    };
    const inConversation = deriveJourneyActivityInputs({ ...base, workedConversations: [{ journeyId: "a", threadId: "t1", title: "T", lastWorkedAt: at(1) }] });
    expect(inConversation[0].lastPhrase).toBeUndefined();
    const own = deriveJourneyActivityInputs({ ...base, workedConversations: [] });
    expect(own[0].lastPhrase).toBe("Listed the folder");
  });
});

describe("the setting of the app's own model", () => {
  const panel = (patch: Partial<Parameters<typeof AppIntelligencePanel>[0]> = {}) => unescape(renderToStaticMarkup(
    <AppIntelligencePanel
      settings={{ enabled: true, model: "google/gemini-2.5-flash-lite", defaultModel: "google/gemini-2.5-flash-lite" }}
      keyConfigured
      busy={false}
      onSave={() => undefined}
      {...patch}
    />,
  ));

  it("says what is sent, where, on whose key, and that nothing goes without a key or switched off", () => {
    const html = panel();
    expect(html).toContain("The app's own model");
    expect(html).toContain("only the agent's final answer");
    expect(html).toContain("OpenRouter");
    expect(html).toContain("your key");
    expect(html).toContain("google/gemini-2.5-flash-lite");
    expect(html).toContain('type="checkbox"');
    expect(html).toContain("checked");
  });

  it("says that without a key nothing is sent", () => {
    expect(panel({ keyConfigured: false })).toContain("No key is kept, so nothing is sent");
  });
});

describe("the call is made in one place, by the shell that holds the key", () => {
  const app = read("../app/App.tsx");
  const shell = read("../../src-tauri/src/app_intelligence.rs");
  const main = read("../../src-tauri/src/main.rs");

  it("is one module in Rust, registered once, and no screen calls OpenRouter by itself", () => {
    expect(main).toContain("mod app_intelligence;");
    expect(main).toContain("app_intelligence::app_turn_phrase");
    expect(shell).toContain("https://openrouter.ai/api/v1/chat/completions");
    expect(app).not.toContain("openrouter.ai/api");
  });

  it("asks for the phrase only after a turn that finished, with the final answer and the Journey's language", () => {
    expect(app).toContain("reduceFinalAnswer(");
    expect(app).toContain("requestTurnPhrase(");
  });

  it("keeps the phrase for the conversation the turn was in and gives each list its conversations' phrases", () => {
    expect(app).toContain("recordConversationPhrase(");
    expect(app).toContain("phraseOf={(threadId) => conversationPhraseOf(workedConversations, journey.id, threadId)}");
  });

  it("uses deepseek/deepseek-v4-flash until the person chooses another model (the Navigator, 2026-12-27)", () => {
    expect(shell).toContain('DEFAULT_MODEL: &str = "deepseek/deepseek-v4-flash"');
  });
});

describe("the privacy pages say the new path", () => {
  it("privacy.md and the manual page on what stays on the machine name the final answer and OpenRouter", () => {
    for (const page of [read("../../docs/privacy.md"), read("../../docs/manual/guide/what-stays-on-my-machine.md")]) {
      expect(page).toContain("final answer");
      expect(page).toContain("app's own model");
    }
  });
});

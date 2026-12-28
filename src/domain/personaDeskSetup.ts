import type { DeskFacts } from "./personaDeskAgreement";
import type { JourneyLanguage } from "./journeyLanguages";

/**
 * CV-015.DS-002.US-1: what a persona's place decides on and says before its desk exists. The plan and the
 * state come from the native side (`plan_persona_desk`, `persona_desk_state`); the words are the plan's
 * appendix, approved by the Navigator on 2026-12-21. Nothing here reads a Journey: a persona's key is never
 * handed to anything that keeps Journeys.
 */
export type DeskRule = "recorded" | "shared_root" | "default_root" | "chosen";
export type DeskExisting = "nothing" | "empty_folder" | "folder_with_files" | "not_a_folder" | "link";
export type DeskPlanAnswer = { path: string; rule: DeskRule; existing: DeskExisting };
export type DeskState = { state: "none" } | { state: "ready" | "gone"; desk: string };

const RULES: readonly string[] = ["recorded", "shared_root", "default_root", "chosen"];
const EXISTING: readonly string[] = ["nothing", "empty_folder", "folder_with_files", "not_a_folder", "link"];

export function parseDeskPlan(value: unknown): DeskPlanAnswer | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { path, rule, existing } = value as Record<string, unknown>;
  if (typeof path !== "string" || path === "" || typeof rule !== "string" || !RULES.includes(rule)) return undefined;
  if (typeof existing !== "string" || !EXISTING.includes(existing)) return undefined;
  return { path, rule: rule as DeskRule, existing: existing as DeskExisting };
}

export function parseDeskState(value: unknown): DeskState | undefined {
  if (!value || typeof value !== "object") return undefined;
  const { state, desk } = value as Record<string, unknown>;
  if (state === "none") return { state };
  if ((state === "ready" || state === "gone") && typeof desk === "string" && desk !== "") return { state, desk };
  return undefined;
}

export function deskSetupHeading(name: string): string {
  return `Set up ${name}'s desk`;
}

export function deskSetupIntro(name: string): string {
  return `A desk is the folder where ${name} works with you: its agreements, its journal, its dossier and its work. It is made once; Set up again brings it up to date.`;
}

export function deskRuleLine(rule: DeskRule): string {
  switch (rule) {
    case "shared_root": return "Beside the other desks of this Mirror.";
    case "default_root": return "In ~/Mirror Personas, in a folder named after this Mirror home, where its desks go when it has none yet.";
    case "chosen": return "The folder you chose.";
    case "recorded": return "The desk this Mirror already records for it.";
  }
}

export function deskPlanSentences(existing: DeskExisting): string[] {
  switch (existing) {
    case "link": return ["That path is a link, and a desk is not made through a link."];
    case "not_a_folder": return ["That path is a file, not a folder."];
    case "nothing": return ["A new folder, with its starting files."];
    case "empty_folder": return ["The folder exists and is empty. It gets its starting files."];
    case "folder_with_files": return ["The folder exists and holds files. They stay as they are; only what is missing is added."];
  }
}

export const DESK_STEP = "Setting up the desk…";

export function deskGoneLine(desk: string): string {
  return `The desk at ${desk} is not there.`;
}

export function deskBriefingFailure(reason: string): string {
  return `The desk was made, but its briefing could not be written: ${reason.replace(/[.!?\s]+$/, "")}. Set up again finishes it.`;
}

export type DeskSetupDeps = {
  /** Makes the folder, has the Core record it and writes the starting files; answers the folder in use. */
  setUp: (folder: string, languageCode: string) => Promise<{ folder: string }>;
  /** Puts the desk's two sections into the persona's briefing, in the language. */
  writeBriefing: (facts: DeskFacts, language: JourneyLanguage) => Promise<unknown>;
  step: (label: string) => void;
};

export type DeskSetupOutcome =
  | { outcome: "done"; desk: string }
  | { outcome: "not_made"; reason: string }
  | { outcome: "briefing_failed"; desk: string; reason: string };

const reasonOf = (error: unknown) => (error instanceof Error ? error.message : String(error)).trim();

/**
 * The press of Start and set up: the desk first (made, recorded, filled), then the briefing's sections. A
 * desk the Core refused leaves nothing and no briefing; a briefing that fails leaves the desk, which Set up
 * again finishes.
 */
export async function runDeskSetup(deps: DeskSetupDeps, facts: DeskFacts, folder: string, language: JourneyLanguage): Promise<DeskSetupOutcome> {
  deps.step(DESK_STEP);
  let desk: string;
  try {
    desk = (await deps.setUp(folder, language.code)).folder;
  } catch (error) {
    return { outcome: "not_made", reason: reasonOf(error) };
  }
  try {
    await deps.writeBriefing(facts, language);
  } catch (error) {
    return { outcome: "briefing_failed", desk, reason: reasonOf(error) };
  }
  return { outcome: "done", desk };
}

/** What a persona's place holds back or shows, from what has been read of its desk. */
export type PersonaDeskRead = { status: "loading" } | { status: "failed"; reason: string } | { status: "read"; state: DeskState };
export type PersonaDeskGate = "open" | "setup" | "wait" | "failed";

/**
 * "open" is the conversation and its composer; anything else holds them back, because a persona's turn
 * runs at its desk and a turn with no desk, or with one that is gone, is refused. While the desk is read
 * the place waits rather than showing a composer it would have to take away.
 */
export function personaDeskGate(read: PersonaDeskRead): PersonaDeskGate {
  if (read.status === "loading") return "wait";
  if (read.status === "failed") return "failed";
  return read.state.state === "ready" ? "open" : "setup";
}

/**
 * CV-015.DS-005: a persona has conversations beside its own only once its desk is set up. Before that the one
 * conversation is the setup, and a second one cannot be told from it. A desk not yet read, gone or unreadable
 * does not count, so the disclosure stays shut rather than opening on a guess.
 */
export function personaHasDesk(read: PersonaDeskRead | undefined): boolean {
  return read?.status === "read" && read.state.state === "ready";
}

export function deskReadFailure(reason: string): string {
  return `Nautilus could not read this persona's desk: ${reason.replace(/[.!?\s]+$/, "")}.`;
}

/** US-2: the line of the deletion's list that says the folder is not touched. */
export function deskStaysLine(desk: string): string {
  return `Its desk at ${desk} stays on disk.`;
}

/** US-2: Set up desk again places its message only where the person has written nothing. */
export const DESK_AGAIN_COMPOSER_NOTE = "Empty the composer first: the message is placed there, never over your words.";

export function deskAgainWriteFailure(reason: string): string {
  return `The briefing could not be brought up to date, so the setup message was not placed: ${reason}`;
}

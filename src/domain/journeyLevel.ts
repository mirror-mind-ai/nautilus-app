import type { BriefingCheck, BriefingSectionName } from "./journeyBriefingCheck";

/**
 * CV-017.DS-004.TS-2: how far a Journey is from ready to work in, read from what the app already reads.
 *
 * Ready to talk: a registered folder the turn can use and a description. Complete: ready to talk, and the
 * briefing check finds all six sections with the app's two as the app writes them. The icon, the canvas
 * and the briefing's size hold nothing back: they are invitations and a nudge.
 */
export type JourneyLevelName = "not_ready" | "ready_to_talk" | "complete";

export type JourneyLevel = {
  level: JourneyLevelName;
  hasFolder: boolean;
  hasDescription: boolean;
  /** The sections the check did not find, in the check's order; empty until the briefing has been read. */
  notWritten: BriefingSectionName[];
  /** Whether the Language and Working Agreement sections are the app's text; true only when both are. */
  appSectionsAsWritten: boolean;
};

export type JourneyLevelFacts = {
  /** The folder registered for the Journey, if any. */
  projectPath?: string;
  /** What the native side says of the folder the next turn would run in; a note means the registered one is not usable. */
  preview?: { path: string; note?: string };
  description?: string;
  /** The check of the briefing as read; absent while it has not been read. */
  check?: BriefingCheck;
};

export function journeyLevel({ projectPath, preview, description, check }: JourneyLevelFacts): JourneyLevel {
  const hasFolder = Boolean(projectPath?.trim()) && !preview?.note?.trim();
  const hasDescription = Boolean(description?.trim());
  const appSectionsAsWritten = check?.fixed.language === "as_written" && check.fixed.workingAgreement === "as_written";
  const level: JourneyLevelName = !hasFolder || !hasDescription
    ? "not_ready"
    : check && check.missing.length === 0 && appSectionsAsWritten ? "complete" : "ready_to_talk";
  return { level, hasFolder, hasDescription, notWritten: check ? [...check.missing] : [], appSectionsAsWritten };
}

/**
 * Whether the app set this Journey up: its briefing carries the app's Working Agreement, as written or
 * changed. Journeys that existed before the app wrote one have none, and are left to DS-006.
 */
export function setUpByTheApp(check: BriefingCheck | undefined): boolean {
  return check !== undefined && check.fixed.workingAgreement !== "missing";
}

/** CV-017.DS-004.US-3: the level in the Journey Briefing panel, one line, none of it a request. */
export function levelLine(level: JourneyLevel): string {
  return level.level === "complete" ? "Level: complete." : level.level === "ready_to_talk" ? "Level: ready to talk." : "Level: not ready to talk yet.";
}

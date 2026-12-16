import type { BriefingCheck } from "../domain/journeyBriefingCheck";
import type { JourneyLevel } from "../domain/journeyLevel";
import type { BriefingReadStatus } from "../domain/journeyBriefing";

/**
 * CV-017.DS-004.US-1: what the not-started surface offers a Journey. Start and set up belongs to every
 * Journey whose briefing is not yet complete, whether the app set it up or not: CR375 writes the app's
 * sections into a Journey that has none before the setup message, which maps a Journey's own files instead
 * of adding new ones (CV-017.DS-006.US-1). A complete Journey keeps the single action. A briefing still
 * being read holds the actions back, and one that cannot be read never keeps a Journey from starting.
 */
export type SetupOffer = "waiting" | "offered" | "plain";

export function journeySetupOffer({ read, check, level, settingUp = false }: {
  read: BriefingReadStatus;
  check?: BriefingCheck;
  level?: JourneyLevel;
  /** CR375: a Journey the app has just created waits until its agreement is written, whatever was read before. */
  settingUp?: boolean;
}): SetupOffer {
  if (settingUp || read === "loading") return "waiting";
  if (read === "failed" || !check || !level) return "plain";
  return level.level !== "complete" ? "offered" : "plain";
}

/** CR375: the Journeys being set up, less one; the same set when it was not in it. */
export function withoutJourney(journeys: ReadonlySet<string>, journeyId: string): Set<string> {
  const next = new Set(journeys);
  next.delete(journeyId);
  return next;
}

/** CV-017.DS-004.US-3: the card shows for a Journey whose briefing has been read and is not complete (CR375: whoever set it up). */
export function levelCardVisible(check: BriefingCheck | undefined, level: JourneyLevel): boolean {
  return check !== undefined && level.level !== "complete";
}

/** The message is placed only where the person has written nothing; their own words are never replaced. */
export function placeOpeningOver(draft: string): boolean {
  return draft.trim() === "";
}

/**
 * CV-017.DS-004.US-2: the line shows while the conversation is empty and the composer holds the message the
 * app placed, changed or not. It goes when the message is sent, when the composer is emptied and when
 * another Journey is selected; it is not kept across a restart.
 */
export function openingLineVisible({ placement, selectedJourney, draftBlank, messageCount }: {
  placement: { journeyId: string } | undefined;
  selectedJourney: string;
  draftBlank: boolean;
  messageCount: number;
}): boolean {
  return placement !== undefined && placement.journeyId === selectedJourney && !draftBlank && messageCount === 0;
}

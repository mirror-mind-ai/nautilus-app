import type { BriefingCheck } from "../domain/journeyBriefingCheck";
import { setUpByTheApp, type JourneyLevel } from "../domain/journeyLevel";
import type { BriefingReadStatus } from "../domain/journeyBriefing";

/**
 * CV-017.DS-004.US-1: what the not-started surface offers a Journey. Start and set up belongs to a Journey
 * the app set up whose briefing is not yet complete; every other Journey keeps today's single action, so the
 * ones that predate the working agreement are never offered a setup they cannot reach the end of (DS-006).
 * A briefing still being read holds the actions back, and one that cannot be read never keeps a Journey from
 * starting.
 */
export type SetupOffer = "waiting" | "offered" | "plain";

export function journeySetupOffer({ read, check, level }: { read: BriefingReadStatus; check?: BriefingCheck; level?: JourneyLevel }): SetupOffer {
  if (read === "loading") return "waiting";
  if (read === "failed" || !check || !level) return "plain";
  return setUpByTheApp(check) && level.level !== "complete" ? "offered" : "plain";
}

/** CV-017.DS-004.US-3: the card shows for a Journey the app set up that is not complete, and for no other. */
export function levelCardVisible(check: BriefingCheck | undefined, level: JourneyLevel): boolean {
  return setUpByTheApp(check) && level.level !== "complete";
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

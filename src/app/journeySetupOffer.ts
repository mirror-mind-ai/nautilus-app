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

/** The message is placed only where the person has written nothing; their own words are never replaced. */
export function placeOpeningOver(draft: string): boolean {
  return draft.trim() === "";
}

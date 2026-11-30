import { invoke } from "@tauri-apps/api/core";
import { sanitizeJourneyBriefing, type JourneyBriefing } from "../domain/journeyBriefing";
import { DEFAULT_JOURNEY_LANGUAGE, writeFixedSectionsWith, type JourneyLanguage } from "../domain/journeyWorkingAgreement";

const UNREADABLE = "Mirror answered without the briefing.";

/** CR263: one Journey's content whole, read from Mirror each time, never from the registry's cache. */
export async function readJourneyBriefing(journeyId: string): Promise<JourneyBriefing> {
  const answer = sanitizeJourneyBriefing(await invoke<unknown>("read_journey_briefing", { journeyId }));
  if (!answer) throw new Error(UNREADABLE);
  return answer;
}

/**
 * CV-017.DS-002.TS-2: write one Journey's briefing whole, through the embedded Core's `mirror identity
 * set`. The native side refuses when the briefing's `updatedAt` is no longer `expectedUpdatedAt`, and
 * reads the briefing back before it answers.
 */
export async function writeJourneyBriefing(journeyId: string, content: string, expectedUpdatedAt: string): Promise<void> {
  await invoke<unknown>("write_journey_briefing", { journeyId, content, expectedUpdatedAt });
}

/** CV-017.DS-002.TS-2: the app's Language and Working Agreement sections, put into a Journey's briefing. */
export async function writeWorkingAgreement(journeyId: string, language: JourneyLanguage = DEFAULT_JOURNEY_LANGUAGE): Promise<"written" | "unchanged"> {
  return writeFixedSectionsWith({ read: readJourneyBriefing, write: writeJourneyBriefing }, journeyId, language);
}

import { journeyAdministrationError } from "./journeyMutation";
import { journeyLanguageByCode, keptJourneyLanguage, type JourneyLanguage, type JourneyLanguageById } from "./journeyLanguages";
import { appTextLanguage } from "./journeyWorkingAgreement";

/**
 * CV-017.DS-003.US-1: a Journey's language changed in the edit form. Only a Journey whose language the app
 * keeps can change it, and only to a language the app carries; the app rewrites its two sections of the
 * briefing first and keeps the new language only once they are written, so the kept value and the
 * briefing never part on a failure.
 */
export function changedJourneyLanguage(languages: JourneyLanguageById, journeyId: string, chosenCode: string): JourneyLanguage | undefined {
  const kept = keptJourneyLanguage(languages, journeyId);
  const chosen = journeyLanguageByCode(chosenCode);
  return kept && chosen && chosen.code !== kept.code ? chosen : undefined;
}

export type LanguageChangeDeps = {
  rewrite: (journeyId: string, language: JourneyLanguage) => Promise<"written" | "unchanged" | "no_sections">;
  keep: (journeyId: string, language: JourneyLanguage) => void;
  /** A passing line while the briefing is written: each write copies the whole Mirror database first. */
  progress: (message: string) => void;
  /** The dialog stays open with this message. */
  fail: (message: string) => void;
  /** The dialog has closed; the line under the tree says this. */
  done: (message: string) => void;
};

// The sections are in the language when the app has texts in it, and in English naming it otherwise.
function writtenIn(language: JourneyLanguage): string {
  return appTextLanguage(language) === language.code ? language.name : `English, naming ${language.name}`;
}

/** True when the new language is kept. */
export async function changeJourneyLanguage(
  deps: LanguageChangeDeps,
  change: { journeyId: string; name: string; from: JourneyLanguage; to: JourneyLanguage },
): Promise<boolean> {
  const { journeyId, name, from, to } = change;
  deps.progress(`Rewriting the Language and Working Agreement sections of ${name}…`);
  let outcome: Awaited<ReturnType<LanguageChangeDeps["rewrite"]>>;
  try {
    outcome = await deps.rewrite(journeyId, to);
  } catch (error) {
    deps.fail(`The language of ${name} stays ${from.name}: ${journeyAdministrationError(error)}`);
    return false;
  }
  if (outcome === "no_sections") {
    deps.fail(`The briefing of ${name} has neither the Language nor the Working Agreement section from the app, so nothing was rewritten. Its language stays ${from.name}.`);
    return false;
  }
  deps.keep(journeyId, to);
  deps.done(`The Language and Working Agreement sections of ${name} were rewritten in ${writtenIn(to)}. Nothing else in its briefing or its folder changed.`);
  return true;
}

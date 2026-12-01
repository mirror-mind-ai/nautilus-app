import { JOURNEY_LANGUAGES, journeyLanguageByCode, type JourneyLanguage } from "../domain/journeyLanguages";
import { appTextLanguage } from "../domain/journeyWorkingAgreement";

const FOLLOW_THE_SYSTEM = "system";

/** What the select's value stores: nothing for "Follow the system", and only a language the app carries. */
export function newJourneyLanguageChoice(value: string): string | undefined {
  return value === FOLLOW_THE_SYSTEM ? undefined : journeyLanguageByCode(value)?.code;
}

/**
 * CV-017.DS-003.US-2: the language new Journeys start in, in Settings, You. "Follow the system" stores
 * nothing, so the system is read again each time; a choice is kept in the app's preferences (TS-2). It is
 * the language of the Journeys, not of the app's screens, which stay in English.
 */
export function NewJourneyLanguageSettings({
  chosen,
  system,
  onChange,
}: {
  chosen: string | undefined;
  system: JourneyLanguage;
  onChange: (code: string | undefined) => void;
}) {
  const effective = journeyLanguageByCode(chosen) ?? system;
  return (
    <section className="settings-section new-journey-language-card" aria-label="Language for new Journeys">
      <div>
        <h3>Language for new Journeys</h3>
        <p>
          A new Journey starts in this language: its starting files and the app's sections of its briefing are
          written in it, and the agent is told to work in it. Each Journey's form can choose another. The app's
          own screens stay in English.
        </p>
      </div>
      <select
        value={journeyLanguageByCode(chosen)?.code ?? FOLLOW_THE_SYSTEM}
        aria-label="Language for new Journeys"
        onChange={(event) => onChange(newJourneyLanguageChoice(event.target.value))}
      >
        <option value={FOLLOW_THE_SYSTEM}>{`Follow the system (${system.name})`}</option>
        {JOURNEY_LANGUAGES.map((language) => (
          <option key={language.code} value={language.code}>{language.name}</option>
        ))}
      </select>
      {effective.code !== "en" && appTextLanguage(effective) === "en" ? (
        <small>{`Nautilus writes its texts in English and Brazilian Portuguese. A Journey in ${effective.name} gets them in English, with ${effective.name} named for the agent.`}</small>
      ) : null}
    </section>
  );
}

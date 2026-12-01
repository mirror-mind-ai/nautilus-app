import { JOURNEY_LANGUAGES, journeyLanguageByCode } from "../domain/journeyLanguages";
import { appTextLanguage } from "../domain/journeyWorkingAgreement";

/**
 * CV-017.DS-003.US-1: a Journey's language on its form. The create form starts from the default of
 * Settings, You (US-2); the edit form shows the language the app keeps for the Journey (TS-2), and a
 * Journey for which it keeps none shows why there is nothing to choose.
 */
export function JourneyLanguageField({
  mode,
  code,
  onChange,
  disabled = false,
}: {
  mode: "create" | "edit";
  /** The language chosen on the form; absent on the edit form of a Journey with no kept language. */
  code: string | undefined;
  onChange: (code: string) => void;
  disabled?: boolean;
}) {
  const language = journeyLanguageByCode(code);
  if (!language) {
    return (
      <div className="journey-language-field">
        <span className="journey-language-field-label">Language</span>
        <small>Nautilus keeps no language for this Journey: it was created before this version, or on another device. Its briefing is left as it is.</small>
      </div>
    );
  }
  return (
    <div className="journey-language-field">
      <label>
        Language
        <select value={language.code} aria-label="Language" disabled={disabled} onChange={(event) => onChange(event.target.value)}>
          {JOURNEY_LANGUAGES.map((each) => (
            <option key={each.code} value={each.code}>{each.name}</option>
          ))}
        </select>
      </label>
      <small>
        {mode === "create"
          ? "Its starting files and the app's sections of its briefing are written in this language, and the agent is told to work in it."
          : "Changing it rewrites the Language and Working Agreement sections of its briefing. Its starting files and what the agent wrote stay as they are."}
      </small>
      {appTextLanguage(language) !== language.code ? (
        <small>{`Nautilus writes its texts in English and Brazilian Portuguese. A Journey in ${language.name} gets them in English, with ${language.name} named for the agent.`}</small>
      ) : null}
    </div>
  );
}

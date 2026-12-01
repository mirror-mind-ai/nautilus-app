/**
 * CV-017.DS-003.TS-1: the languages a Journey can work in, and the one the system names. They are the
 * eleven of the voice list, named in English because the app's own screens stay in English. The app
 * writes its texts by hand in English and Brazilian Portuguese (TS-3); a Journey in any other of these
 * languages gets the English texts with its language named in the briefing.
 *
 * The system's language comes from the webview. Measured on 2026-11-30, a WKWebView on macOS 26 answers
 * `navigator.languages` with the system's list even inside a bundle with no localization of its own, as
 * Nautilus's is. WebKit 15 (macOS 12) and WebView2 are declared, not measured; the setting of US-2 is
 * the answer when either names the wrong language.
 */
export type JourneyLanguage = { code: string; name: string };

export const JOURNEY_LANGUAGES: readonly JourneyLanguage[] = [
  { code: "en", name: "English" },
  { code: "pt-BR", name: "Brazilian Portuguese" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "nl", name: "Dutch" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
];

export const ENGLISH: JourneyLanguage = JOURNEY_LANGUAGES[0];

/** The language with exactly this code; a code the app does not carry has none. */
export function journeyLanguageByCode(code: unknown): JourneyLanguage | undefined {
  return typeof code === "string" ? JOURNEY_LANGUAGES.find((language) => language.code === code) : undefined;
}

// The primary subtag of a language tag: `pt-BR` and `pt_PT` are `pt`, `zh-Hant-TW` is `zh`.
function primarySubtag(tag: string): string {
  return tag.trim().split(/[-_]/)[0].toLowerCase();
}

/**
 * The first language on the system's list that the app carries, by its primary subtag, so any
 * Portuguese is Brazilian Portuguese. English when the list holds none of them.
 */
export function systemJourneyLanguage(tags: readonly string[]): JourneyLanguage {
  for (const tag of tags) {
    const primary = primarySubtag(tag);
    const match = primary ? JOURNEY_LANGUAGES.find((language) => primarySubtag(language.code) === primary) : undefined;
    if (match) return match;
  }
  return ENGLISH;
}

/** The webview's list of languages, or its one language where the list is empty. */
export function webviewLanguageTags(source: { languages?: readonly string[]; language?: string } | undefined): string[] {
  if (source?.languages && source.languages.length > 0) return [...source.languages];
  return source?.language ? [source.language] : [];
}

/**
 * CV-017.DS-003.TS-2: the language the app keeps for each Journey, a code by the Journey's id, in the
 * app's preferences beside the Journey's image. The Navigator settled on 2026-11-30 that it is kept as
 * a structured value and never read back from the briefing, whose Language section is only what the
 * app writes from it for the agent. The preferences stay on one device and one channel.
 */
export type JourneyLanguageById = Record<string, string>;

const JOURNEY_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

/** The default for new Journeys: the one the person chose, or the system's while they choose none. */
export function defaultNewJourneyLanguage(chosen: string | undefined, systemTags: readonly string[]): JourneyLanguage {
  return journeyLanguageByCode(chosen) ?? systemJourneyLanguage(systemTags);
}

/** The language the app keeps for a Journey, when it keeps one. */
export function keptJourneyLanguage(languages: JourneyLanguageById | undefined, journeyId: string): JourneyLanguage | undefined {
  return languages && Object.prototype.hasOwnProperty.call(languages, journeyId) ? journeyLanguageByCode(languages[journeyId]) : undefined;
}

/** A chosen default the app carries; anything else is no choice. */
export function parseNewJourneyLanguage(value: unknown): string | undefined {
  return journeyLanguageByCode(value)?.code;
}

/**
 * The map as the preferences file holds it. An entry whose id is not a Journey's or whose code the app does
 * not carry is dropped alone; a value that is not a map is no map. Neither costs the rest of the file.
 */
export function parseJourneyLanguageById(value: unknown): JourneyLanguageById | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([journeyId, code]) => JOURNEY_ID.test(journeyId) && journeyLanguageByCode(code) !== undefined),
  ) as JourneyLanguageById;
}

/** The map without the Journeys the registry no longer holds, as the Journeys' images are. */
export function sanitizeJourneyLanguageById(languages: JourneyLanguageById, isJourney: (journeyId: string) => boolean): JourneyLanguageById {
  return Object.fromEntries(Object.entries(languages).filter(([journeyId]) => isJourney(journeyId)));
}

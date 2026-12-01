import { describe, expect, it } from "vitest";
import {
  ENGLISH,
  JOURNEY_LANGUAGES,
  journeyLanguageByCode,
  systemJourneyLanguage,
  webviewLanguageTags,
} from "../domain/journeyLanguages";

// CV-017.DS-003.TS-1: the languages a Journey can work in, and the one the system names. Measured on
// 2026-11-30: a WKWebView on macOS 26 answers `navigator.languages` with the system's list (`["pt-BR"]`)
// even inside a bundle that has no localization of its own. WebKit 15 and WebView2 are declared, not
// measured; the reduction below takes whatever tags they give.

describe("CV-017.DS-003.TS-1 the languages a Journey can work in", () => {
  it("are the eleven of the voice list, named in English, English first", () => {
    expect(JOURNEY_LANGUAGES.map((language) => `${language.code}:${language.name}`)).toEqual([
      "en:English",
      "pt-BR:Brazilian Portuguese",
      "es:Spanish",
      "fr:French",
      "de:German",
      "it:Italian",
      "nl:Dutch",
      "ru:Russian",
      "ja:Japanese",
      "ko:Korean",
      "zh:Chinese",
    ]);
    expect(ENGLISH).toEqual({ code: "en", name: "English" });
  });

  it("are found by their code and by nothing else", () => {
    expect(journeyLanguageByCode("pt-BR")).toEqual({ code: "pt-BR", name: "Brazilian Portuguese" });
    expect(journeyLanguageByCode("de")?.name).toBe("German");
    expect(journeyLanguageByCode("pt")).toBeUndefined();
    expect(journeyLanguageByCode("PT-BR")).toBeUndefined();
    expect(journeyLanguageByCode("eo")).toBeUndefined();
    expect(journeyLanguageByCode(undefined)).toBeUndefined();
    expect(journeyLanguageByCode(7)).toBeUndefined();
  });
});

describe("CV-017.DS-003.TS-1 the system's language", () => {
  it("reduces any Portuguese to Brazilian Portuguese", () => {
    for (const tag of ["pt-BR", "pt", "pt-PT", "pt_BR", "PT-br"]) {
      expect(systemJourneyLanguage([tag]).code, tag).toBe("pt-BR");
    }
  });

  it("reduces a tag to its primary language", () => {
    expect(systemJourneyLanguage(["en-GB"]).code).toBe("en");
    expect(systemJourneyLanguage(["es-419"]).code).toBe("es");
    expect(systemJourneyLanguage(["zh-Hant-TW"]).code).toBe("zh");
    expect(systemJourneyLanguage(["de-CH"]).code).toBe("de");
  });

  it("takes the first language on the system's list that the app carries", () => {
    expect(systemJourneyLanguage(["fr-CA", "pt-BR"]).code).toBe("fr");
    expect(systemJourneyLanguage(["eo", "ca-ES", "it-IT", "en-US"]).code).toBe("it");
  });

  it("falls back to English for an empty list or one with no language the app carries", () => {
    expect(systemJourneyLanguage([])).toEqual(ENGLISH);
    expect(systemJourneyLanguage(["eo", "sv-SE", ""])).toEqual(ENGLISH);
  });
});

describe("CV-017.DS-003.TS-1 what the webview says", () => {
  it("is its list of languages, or its one language where the list is empty", () => {
    expect(webviewLanguageTags({ languages: ["pt-BR", "en-US"], language: "pt-BR" })).toEqual(["pt-BR", "en-US"]);
    expect(webviewLanguageTags({ languages: [], language: "de-DE" })).toEqual(["de-DE"]);
    expect(webviewLanguageTags({ language: "ja" })).toEqual(["ja"]);
    expect(webviewLanguageTags({})).toEqual([]);
    expect(webviewLanguageTags(undefined)).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import {
  createPersistedJourneyPreferences,
  defaultJourneyPreferenceState,
  parsePersistedJourneyPreferences,
  sanitizeJourneyPreferenceState,
} from "../domain/journeyPreferencePersistence";
import { defaultNewJourneyLanguage, keptJourneyLanguage } from "../domain/journeyLanguages";
import { fixtureJourneyRegistry } from "../fixtures/journeyRegistry";

// CV-017.DS-003.TS-2: where the languages are kept. The Navigator settled on 2026-11-30 that a Journey's
// language is a structured value in the app's preferences, beside its image, never read back from the
// briefing's text, which the agent may change. The default for new Journeys sits beside it, stored only
// when the person chooses one.

function roundTrip(preferences: Record<string, unknown>) {
  const saved = JSON.parse(JSON.stringify(createPersistedJourneyPreferences(
    { ...defaultJourneyPreferenceState, pinnedJourneyIds: ["nautilus"], ...preferences },
    new Date("2026-11-30T12:00:00.000Z"),
  )));
  return parsePersistedJourneyPreferences(saved)?.preferences;
}

function fileWith(preferences: Record<string, unknown>) {
  return parsePersistedJourneyPreferences({
    schemaVersion: "0.1.0",
    preferences: { pinnedJourneyIds: ["nautilus"], recentJourneyIds: [], journeyListOrder: "recent", sidebarCompact: false, ...preferences },
    savedAt: "2026-11-30T12:00:00.000Z",
  })?.preferences;
}

describe("CV-017.DS-003.TS-2 the default language for new Journeys", () => {
  it("is absent from preferences saved without one, so it follows the system", () => {
    const read = roundTrip({});
    expect(read).toBeDefined();
    expect(read?.newJourneyLanguage).toBeUndefined();
    expect(read && "newJourneyLanguage" in read).toBe(false);
  });

  it("survives a save and a read once chosen", () => {
    expect(roundTrip({ newJourneyLanguage: "de" })?.newJourneyLanguage).toBe("de");
    expect(roundTrip({ newJourneyLanguage: "pt-BR" })?.newJourneyLanguage).toBe("pt-BR");
  });

  it("is dropped when the app does not carry its code, and costs nothing else", () => {
    const read = fileWith({ newJourneyLanguage: "eo" });
    expect(read?.newJourneyLanguage).toBeUndefined();
    expect(read?.pinnedJourneyIds).toEqual(["nautilus"]);
    expect(fileWith({ newJourneyLanguage: 7 })?.pinnedJourneyIds).toEqual(["nautilus"]);
  });

  it("is the chosen language, or the system's when none is chosen", () => {
    expect(defaultNewJourneyLanguage(undefined, ["pt-BR"]).code).toBe("pt-BR");
    expect(defaultNewJourneyLanguage("en", ["pt-BR"]).code).toBe("en");
    expect(defaultNewJourneyLanguage("es", []).code).toBe("es");
    expect(defaultNewJourneyLanguage("eo", ["fr-FR"]).code).toBe("fr");
    expect(defaultNewJourneyLanguage(undefined, []).code).toBe("en");
  });
});

describe("CV-017.DS-003.TS-2 each Journey's language", () => {
  it("survives a save and a read", () => {
    const read = roundTrip({ journeyLanguageById: { nautilus: "pt-BR", amplia: "es" } });
    expect(read?.journeyLanguageById).toEqual({ nautilus: "pt-BR", amplia: "es" });
    expect(keptJourneyLanguage(read?.journeyLanguageById, "nautilus")).toEqual({ code: "pt-BR", name: "Brazilian Portuguese" });
    expect(keptJourneyLanguage(read?.journeyLanguageById, "amplia")?.name).toBe("Spanish");
  });

  it("drops an entry whose code the app does not carry or whose id is not a Journey's, and only that entry", () => {
    const read = fileWith({ journeyLanguageById: { nautilus: "pt-BR", amplia: "eo", "Not An Id": "en", other: 3 } });
    expect(read?.journeyLanguageById).toEqual({ nautilus: "pt-BR" });
    expect(keptJourneyLanguage(read?.journeyLanguageById, "amplia")).toBeUndefined();
  });

  it("degrades to none when the map is not a map, and costs nothing else", () => {
    for (const value of ["pt-BR", ["nautilus"], null]) {
      const read = fileWith({ journeyLanguageById: value });
      expect(read?.pinnedJourneyIds).toEqual(["nautilus"]);
      expect(read?.journeyLanguageById ?? {}).toEqual({});
    }
  });

  it("is absent for a Journey the app keeps no language for", () => {
    expect(keptJourneyLanguage({}, "nautilus")).toBeUndefined();
    expect(keptJourneyLanguage(undefined, "nautilus")).toBeUndefined();
  });

  it("goes with a Journey that is no longer in the registry", () => {
    const sanitized = sanitizeJourneyPreferenceState(
      { ...defaultJourneyPreferenceState, newJourneyLanguage: "es", journeyLanguageById: { nautilus: "pt-BR", gone: "en" } },
      fixtureJourneyRegistry,
    );
    expect(sanitized.journeyLanguageById).toEqual({ nautilus: "pt-BR" });
    expect(sanitized.newJourneyLanguage).toBe("es");
  });
});

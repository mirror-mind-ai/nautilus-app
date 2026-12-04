import { describe, expect, it } from "vitest";
import {
  createPersistedJourneyPreferences,
  defaultJourneyPreferenceState,
  parsePersistedJourneyPreferences,
  sanitizeJourneyPreferenceState,
} from "../domain/journeyPreferencePersistence";
import { fixtureJourneyRegistry } from "../fixtures/journeyRegistry";

// CR320, after the first validation: where the person was in each Journey has to survive the app
// being closed, which on Windows is usually the window's X. It is kept in the preference file, like
// where the person last stood in a Journey's conversations (CR137).

const view = {
  nautilus: {
    altitude: "operational",
    operationalSurface: "artifacts",
    field: { expandedPaths: ["docs", "docs/a"], place: { kind: "node", relativePath: "docs/a/b.md" }, previewExpanded: true },
  },
} as const;

function roundTrip(preferences: Record<string, unknown>) {
  const saved = JSON.parse(JSON.stringify(createPersistedJourneyPreferences(
    { ...defaultJourneyPreferenceState, pinnedJourneyIds: ["nautilus"], ...preferences },
    new Date("2026-12-04T12:00:00.000Z"),
  )));
  return parsePersistedJourneyPreferences(saved)?.preferences;
}

describe("CR320 the remembered views in the preference file", () => {
  it("survives a save and a read", () => {
    expect(roundTrip({ journeyViewById: view })?.journeyViewById).toEqual(view);
  });

  it("is absent from preferences saved without one", () => {
    const read = roundTrip({});
    expect(read).toBeDefined();
    expect(read && "journeyViewById" in read).toBe(false);
  });

  it("costs the person nothing else when it cannot be read", () => {
    const file = parsePersistedJourneyPreferences({
      schemaVersion: "0.1.0",
      preferences: { pinnedJourneyIds: ["nautilus"], recentJourneyIds: [], journeyListOrder: "recent", sidebarCompact: false, journeyViewById: 7 },
      savedAt: "2026-12-04T12:00:00.000Z",
    })?.preferences;
    expect(file?.pinnedJourneyIds).toEqual(["nautilus"]);
    expect(file?.journeyViewById).toEqual({});
  });

  it("forgets a Journey the registry no longer holds", () => {
    const kept = sanitizeJourneyPreferenceState(
      { ...defaultJourneyPreferenceState, journeyViewById: { ...view, "gone-journey": { operationalSurface: "canvas" } } },
      fixtureJourneyRegistry,
    );
    expect(Object.keys(kept.journeyViewById ?? {})).toEqual(["nautilus"]);
  });
});

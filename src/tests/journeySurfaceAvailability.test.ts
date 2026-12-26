import { describe, expect, it } from "vitest";
import {
  isJourneyAltitudeAvailable,
  isOperationalSurfaceAvailable,
  journeySurfaceAvailability,
  normalizeJourneySurfaceSelection,
  shouldShowJourneyAltitudeSwitcher,
} from "../app/journeySurfaceAvailability";


describe("temporary Journey surface availability", () => {
  it("keeps one explicit re-enablement policy", () => {
    expect(journeySurfaceAvailability).toEqual({
      altitude: { operational: true, tactical: false, strategic: false },
      operational: { chat: true, briefing: true, artifacts: true, canvas: true, deskCanvas: false, memory: true, ariad: false },
    });
    expect(isJourneyAltitudeAvailable("operational")).toBe(true);
    expect(isOperationalSurfaceAvailable("artifacts")).toBe(true);
    expect(isOperationalSurfaceAvailable("canvas")).toBe(true);
    expect(shouldShowJourneyAltitudeSwitcher()).toBe(false);
    expect(shouldShowJourneyAltitudeSwitcher({
      operational: true,
      tactical: true,
      strategic: false,
    })).toBe(true);
  });

  it("normalizes stale hidden selections to functional surfaces", () => {
    expect(normalizeJourneySurfaceSelection("tactical", "ariad")).toEqual({
      altitude: "operational",
      operationalSurface: "chat",
    });
    // CR393: the Field survives while its view is shown, and is dropped while the chamber is off,
    // which is how a person starts out.
    expect(normalizeJourneySurfaceSelection("strategic", "artifacts", { journey: { on: true, views: { artifacts: true, canvas: true, memory: true, briefing: true } } })).toEqual({
      altitude: "operational",
      operationalSurface: "artifacts",
    });
    expect(normalizeJourneySurfaceSelection("strategic", "artifacts")).toEqual({
      altitude: "operational",
      operationalSurface: "chat",
    });
    expect(normalizeJourneySurfaceSelection("operational", "chat")).toEqual({
      altitude: "operational",
      operationalSurface: "chat",
    });
  });
});

import type { JourneyAltitude } from "./journeyAltitudePreview";
import type { OperationalSurface } from "./OperationalWorkspaceSwitcher";
import { DEFAULT_APP_CHAMBERS, isJourneyChamberView, isJourneyChamberViewShown, type AppChambers } from "../domain/appChambers";

export const journeySurfaceAvailability = Object.freeze({
  altitude: {
    operational: true,
    tactical: false,
    strategic: false,
  },
  operational: {
    chat: true,
    briefing: true,
    artifacts: true,
    canvas: true,
    memory: true,
    ariad: false,
  },
} as const satisfies {
  altitude: Record<JourneyAltitude, boolean>;
  operational: Record<OperationalSurface, boolean>;
});

export function isJourneyAltitudeAvailable(altitude: JourneyAltitude): boolean {
  return journeySurfaceAvailability.altitude[altitude];
}

export function shouldShowJourneyAltitudeSwitcher(
  availability: Readonly<Record<JourneyAltitude, boolean>> = journeySurfaceAvailability.altitude,
): boolean {
  return Object.values(availability).filter(Boolean).length > 1;
}

export function isOperationalSurfaceAvailable(surface: OperationalSurface): boolean {
  return journeySurfaceAvailability.operational[surface];
}

/**
 * CR393: a surface is shown when it is available and, for a view of the Journey Chamber, while the
 * chamber and the view's own switch are on (CV-012.DS-001's extension switches before it).
 */
export function isOperationalSurfaceShown(
  surface: OperationalSurface,
  chambers: Readonly<AppChambers> = DEFAULT_APP_CHAMBERS,
): boolean {
  if (!isOperationalSurfaceAvailable(surface)) return false;
  return isJourneyChamberView(surface) ? isJourneyChamberViewShown(chambers, surface) : true;
}

export function normalizeJourneySurfaceSelection(
  altitude: JourneyAltitude,
  operationalSurface: OperationalSurface,
  chambers: Readonly<AppChambers> = DEFAULT_APP_CHAMBERS,
): { altitude: JourneyAltitude; operationalSurface: OperationalSurface } {
  return {
    altitude: isJourneyAltitudeAvailable(altitude) ? altitude : "operational",
    operationalSurface: isOperationalSurfaceShown(operationalSurface, chambers) ? operationalSurface : "chat",
  };
}

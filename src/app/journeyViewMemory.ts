import { documentationAncestorPaths } from "../domain/journeyDocumentation";
import type { FieldPlace } from "../domain/fieldHistory";
import type { JourneyAltitude } from "./journeyAltitudePreview";
import type { OperationalSurface } from "./OperationalWorkspaceSwitcher";

// CR320: where the person was in each Journey, kept for the life of the app so that coming back,
// from another tab or another Journey, finds the tab, the open folders and the file as they were.
// A place is a path, never a node, for the reason `fieldHistory` gives: the tree is read again.

export type RememberedFieldView = {
  expandedPaths: readonly string[];
  place: FieldPlace;
};

export type RememberedJourneyView = {
  altitude?: JourneyAltitude;
  operationalSurface?: OperationalSurface;
  field?: RememberedFieldView;
};

export type JourneyViewMemory = Readonly<Record<string, RememberedJourneyView>>;

export const EMPTY_JOURNEY_VIEW_MEMORY: JourneyViewMemory = Object.freeze({});

export function recallJourneyView(memory: JourneyViewMemory, journeyId: string): RememberedJourneyView | undefined {
  return memory[journeyId];
}

/** Updates what is known of one Journey and leaves what the update does not name as it was. */
export function rememberJourneyView(
  memory: JourneyViewMemory,
  journeyId: string,
  update: RememberedJourneyView,
): JourneyViewMemory {
  return { ...memory, [journeyId]: { ...memory[journeyId], ...update } };
}

/** The folders to read to show a remembered field again: the open ones and those above the place, shallow first. */
export function foldersToReadForFieldView(view: RememberedFieldView): string[] {
  const placeAncestors = view.place.kind === "node" ? documentationAncestorPaths(view.place.relativePath) : [];
  return [...new Set([...view.expandedPaths, ...placeAncestors])]
    .sort((left, right) => left.split("/").length - right.split("/").length);
}

/** The altitude and tab to show on arriving at a Journey; one never left opens on the Conversation. */
export function surfaceToPresentForJourney(
  memory: JourneyViewMemory,
  journeyId: string,
): { altitude: JourneyAltitude; operationalSurface: OperationalSurface } {
  const remembered = recallJourneyView(memory, journeyId);
  return {
    altitude: remembered?.altitude ?? "operational",
    operationalSurface: remembered?.operationalSurface ?? "chat",
  };
}

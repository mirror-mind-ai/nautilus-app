import { DEFAULT_APP_CHAMBERS, type AppChambers } from "../../domain/appChambers";

/** CR393: the Journey Chamber on, with the Field's and the Canvas's own switches as given. */
export const journeyChamberWith = ({ field = true, canvas = true }: { field?: boolean; canvas?: boolean } = {}): AppChambers => ({
  journey: { on: true, views: { ...DEFAULT_APP_CHAMBERS.journey.views, artifacts: field, canvas } },
});

export const ALL_VIEWS = journeyChamberWith();
export const MEMORY_AND_BRIEFING_ONLY = journeyChamberWith({ field: false, canvas: false });

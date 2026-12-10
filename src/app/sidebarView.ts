/**
 * What the full sidebar shows, one view at a time. CR365 took Recent away: Activity already lists
 * every Journey, the idle ones by their last work. CR366 took Pinned away: the pinned Journeys hold
 * the top of Activity. The compact sidebar is icons only and keeps its own list, whatever view the
 * full one is on.
 */
export type SidebarView = "activity" | "journeys";

export const SIDEBAR_VIEWS: readonly SidebarView[] = ["activity", "journeys"];

export function parseSidebarView(value: unknown): SidebarView | undefined {
  return SIDEBAR_VIEWS.find((view) => view === value);
}

import type { JourneyListOrder } from "../domain/journeyRegistry";

export type RecentJourneyListPresentation = {
  order: JourneyListOrder;
};

type ScrollableRecentJourneyViewport = {
  scrollTo(options: ScrollToOptions): void;
};

export function shouldFollowRecentJourneyAdmission(
  presentation: RecentJourneyListPresentation,
): boolean {
  return presentation.order === "recent";
}

export function followRecentJourneyAdmission(
  viewport: ScrollableRecentJourneyViewport | null,
  presentation: RecentJourneyListPresentation,
  prefersReducedMotion: boolean,
): boolean {
  if (!viewport || !shouldFollowRecentJourneyAdmission(presentation)) return false;
  viewport.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  return true;
}

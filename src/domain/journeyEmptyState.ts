/** CR220: what the sidebar says when it shows no Journey, and whether it offers to create one. */
export type JourneyEmptyState = {
  title: string;
  hint: string;
  offersCreation: boolean;
};

export function journeyEmptyState({ hasJourneys, search }: { hasJourneys: boolean; search: string }): JourneyEmptyState {
  const query = search.trim();
  // With no Journey at all, every view offers the first one: the tree tools that hold New Journey
  // show only in the Journeys view.
  if (!hasJourneys) return { title: "No Journeys yet", hint: "Create a Journey to begin.", offersCreation: true };
  if (query) return { title: `No Journeys found for “${query}”`, hint: "Try another search.", offersCreation: false };
  return { title: "No active Journeys", hint: "Show the inactive ones from the tree tools.", offersCreation: false };
}

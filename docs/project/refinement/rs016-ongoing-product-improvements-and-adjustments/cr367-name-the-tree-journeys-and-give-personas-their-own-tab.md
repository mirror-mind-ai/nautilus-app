[< RS016](index.md)

# CR367: Name the Tree "Journeys", Search the Sidebar, and Give Personas Their Own Tab

**Status:** captured 2026-12-10; read against the code, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-10, in this Journey: "the Tree tab could be renamed Journeys, Search Journey could be the sidebar's search, and the component that shows the personas at the bottom of the sidebar could move to a tab beside the Journeys tab."

## Friction

**Read from the code (2026-12-10), not observed.**

- The view button is labelled `Tree` (`aria-label="Show Journey tree"`), and it carries the tree's own menu (Create Journey, Reload Journey tree) and tools (New Journey, Collapse, Expand, inactive).
- `src/app/JourneySearchControl.tsx` reads "Search journeys" and filters the Journeys of Activity and of the tree.
- `src/app/PersonaSidebarSection.tsx` (CR221) sits under the Journeys, folds open, and has its own field, "Filter personas", its ＋ and each row's ⋯ with Delete. The compact sidebar opens it through ◇.

## What would be planned

1. Rename the view `Journeys`, keeping its menu and tools.
2. Add a `Personas` view beside it that shows the persona list in the sidebar's whole height; the section at the bottom goes away. The ＋, the ⋯ and the compact ◇ lead to that view.
3. One field, "Search", at the top of the sidebar, that filters what the current view shows: Journeys in Activity and Journeys, personas in Personas; the personas' own field goes away.
4. Tests first: the names and order of the views (Activity, Journeys, Personas), the search per view, the persona actions in their new place, the compact sidebar.

## Not Done

Nothing built.

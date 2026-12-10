[< RS016](index.md)

# CR367: Name the Tree "Journeys", Search the Sidebar, and Give Personas Their Own Tab

**Status:** in_progress 2026-12-10; built test first on `cr-365-367-sidebar` (commit `ad044d9f`), waiting for the Navigator's validation in the dev app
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

## Decisions (the Navigator, 2026-12-10)

- What is pinned is a Journey, not a conversation. A pinned Journey keeps, under its row, the conversations of the last hours, and has the same disclosure every Activity row has.
- A pinned Journey in motion is listed once, in the pinned block; its state is said on its own row.
- The pinned block has no heading; each of its rows carries the ◆ mark.
- An open row's full list takes the place of the last hours' lines; what is in motion keeps its mark there.
- The pin order is dragged in the pinned block of Activity; Pin, Unpin and the moves stay in the Journey's menu.
- One branch for CR365 to CR367, one commit each, validated together in the dev app. Built in the order CR365, CR366, CR367 (not the CR367-first order first proposed), so the views' state was rewritten once, not three times.

## Built (tested, not yet observed by the Navigator)

- The views are Activity, Journeys and Personas, in that order. Journeys (`Show Journeys`) keeps the tree's menu and tools.
- `src/app/PersonaSidebarSection.tsx`: a view of its own, always open, taking the list's place and height: heading with the count, ＋, each row's ⋯. Its own filter field and the fold are gone; the fold's remembered state is no longer written (the field stays readable in the preferences file).
- `src/app/JourneySearchControl.tsx`: "Search", the sidebar's one field. It filters the Journeys in Activity and Journeys and the personas in Personas, and counts in that view's noun ("1 persona for …").
- The compact sidebar's separate ◇ is gone: its Personas tab icon opens the full sidebar on that view.
- Tests: `src/tests/cr367SidebarTabs.test.tsx`, written first and seen failing; the CR221 to CR223 persona tests rewritten to the view. Frontend suite: as in CR365.

## Not Done

The Navigator's validation in the dev app.


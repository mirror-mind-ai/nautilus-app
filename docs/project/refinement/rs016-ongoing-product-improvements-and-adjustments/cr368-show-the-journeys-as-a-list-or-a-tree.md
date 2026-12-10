[< RS016](index.md)

# CR368: Show the Journeys as a List or a Tree

**Status:** captured 2026-12-10; read against the code
**Driver:** Navigator
**Requested:** on 2026-12-10, in this Journey, after validating CR365 to CR367: "Swap the Collapse/Expand buttons for List/Tree. The person could see the list of Journeys as a list or as a tree. As a list, the cards share one layout with Activity and Personas. Tree would be a special view with the layout it has now. Collapse and Expand would move to the right-click of an item with children (sensitive to its state, open or closed). An open question is how to order the list: another button, alphabetical or most recently used?"

## Friction

**Read from the code (2026-12-10), not observed.**

- Since CR365 to CR367 the Activity rows and the persona rows share one card (`journey-activity-row`, radius, padding, 30px visual), but the Journeys tab only knows the tree (`journey-item tree-node`), with its own indentation, chevrons and icons. There is no way to see every Journey as cards.
- The tree's tools (`Journey tree tools` in `src/app/App.tsx`) carry New Journey, Collapse all, Expand all and the inactive toggle. Collapsing one branch is only its chevron; collapsing everything is a button always on screen.
- The Journey's menu (`src/app/JourneyItemContextMenu.tsx`) has no Collapse or Expand.

## Plan

1. The Journeys tab's tools: `＋ New Journey`, a `List | Tree` switch, and, in List, a `Recent | A–Z` order; the inactive toggle stays and applies to both. Collapse and Expand leave the tools.
2. List draws every Journey, at any depth, with the Activity card (`JourneyActivityList` without its groups): its state, its last hours' conversations and its disclosure; a pinned Journey keeps its ◆ but is not lifted. Recent orders by the last worked time, the never worked last by name; A–Z by name. The search filters it.
3. Tree stays as it is, drag to reparent included. The right-click of a Journey with visible children offers `Collapse` or `Expand`, by its state; the tab's right-click menu gains `Collapse all` and `Expand all`, so the bulk action is not lost.
4. The switch and the order are kept per runtime channel in the renderer's storage, like the sidebar's view. Tree until another is chosen, so nothing changes for whoever does not choose.
5. Tests first: the list's order, the ungrouped list, the storage defaults, the tools, the menus.

## Decisions

- The Navigator asked for the capture and the build in the same word ("capture a CR368 e implemente"). The order question was left open; the Driver proposes `Recent | A–Z`, shown only in List, for the Navigator to confirm or change in the dev app.
- The branch is cut from the local `main` (with the merge of CR365 to CR367, `84bb72ee`), not from `origin/main`, which does not hold them yet: this CR is built on them.

## Not Done

Nothing built.

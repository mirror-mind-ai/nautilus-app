[< RS016](index.md)

# CR368: Show the Journeys as a List or a Tree

**Status:** done 2026-12-10 (Navigator); merged into `main` as `cc6aee43` (code `b4e6af37` to `99715a78`)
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

## Built

- `src/domain/journeyActivity.ts`: `listJourneyActivity(journeys, sort)` gives one `list` block, Recent or A–Z (by name, ignoring case).
- `src/app/JourneyActivityList.tsx`: with `listSort`, the list instead of Activity's groups: no heading, no pinned block, ◆ on a pinned row, no pin drag.
- `src/app/sidebarView.ts`, `src/app/sidebarPresentationStorage.ts`: `JourneysLayout` (`list`, `tree`) and `JourneyListSort` (`recent`, `name`), kept per runtime channel; the tree and Recent until chosen.
- `src/app/App.tsx`: the tools carry `List | Tree` and, in List, `Recent | A–Z`; the list takes the tree's place on screen (`is-replaced-by-list`) while the tree stays mounted; the inactive toggle filters the list too. `treeDisclosureOf` gives a Journey's menu `Collapse` or `Expand` only in the tree and only when it shows children; the tab's menu has `Collapse all` and `Expand all`, disabled in List.
- `src/app/JourneyItemContextMenu.tsx`: the `Collapse` or `Expand` item, before Edit.
- The narrow-width rule that hid the Collapse and Expand labels (CR220, CR293) went with them.
- Tests: `src/tests/cr368JourneysListOrTree.test.tsx`, written first and seen failing; CR220, CR293, CR366 and Activity tests that named the old tools rewritten. Frontend suite at `288e64c2`: 461 files, 3941 passed, 11 skipped; `npm run build` ok. Rust untouched, not run.

## Adjusted after the Navigator's first look (2026-12-10)

- List, Tree, Recent and A–Z are small line icons (`src/app/JourneyToolIcon.tsx`); each word is the button's hint and accessible name (`e6556660`). The tree icon was chosen among three drawn and rendered outside the app.
- The Journeys tab's right-click menu had its items centred. It lives inside the tabs' control, so every `.journey-order-control button` rule reached its items (centring, the tabs' padding, the light-theme looks). Those rules now name only the tabs (`> button`); the items start at the left, each glyph in a fixed column (`288e64c2`). Read from the code, not reproduced before the fix.
- That fix left the menu's items with the bare button's accent fill, in the dark and the light themes (the Navigator's two screenshots): the tabs' rules had also given them a transparent background and no border. The menu now states both itself (`.journey-tree-context-menu button`), the commit after `288e64c2`.
- In a light theme (the Navigator's screenshot) the hovered item had pale ink on a light fill, since the dark hover rule is more specific than the themes' `:where` rule; and Create Journey stayed lit, since the menu focuses its first item on opening and the focus fill stayed while the pointer lit another. The themes now state the hover ink; while the pointer is in the menu only the item under it is lit, and with the keyboard the focused one still is. Read from the rules, not reproduced before the fix.

## Closed

Validated by the Navigator in the dev app on 2026-12-10, after the three adjustments above, and closed on their word ("pode fechar a CR368"). The order of the list stayed `Recent | A–Z`. Merged into `main` with `git merge --no-ff` as `cc6aee43`. On the merged result the frontend suite passed in a clean environment (461 files, 3942 passed, 11 skipped), with `tsc` and `npm run build` clean; the Rust suite was not run, as no Rust file changed. Not pushed, not released.

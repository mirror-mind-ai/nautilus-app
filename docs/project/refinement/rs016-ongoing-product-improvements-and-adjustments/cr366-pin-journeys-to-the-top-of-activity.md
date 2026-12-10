[< RS016](index.md)

# CR366: Pin Journeys to the Top of Activity

**Status:** done 2026-12-10 (Navigator); merged into `main` as `84bb72ee` (code `cfecc4bf`)
**Driver:** Navigator
**Requested:** on 2026-12-10, in this Journey: "remove the Pinned tab and change this feature into something like WhatsApp's pin. When I pin a conversation in WhatsApp it moves it up and keeps it always visible at the top. What is below keeps changing by its own rules, but what is on top stays stable."

## Friction

**Read from the code (2026-12-10), not observed.**

- What is pinned today is a **Journey** (`pinnedJourneyIds` in the Journey preferences; "Pin Journey" / "Unpin Journey" and the moves up, down and to the top in `src/app/JourneyItemContextMenu.tsx`; drag to reorder in the Pinned view through `placePinnedJourney`).
- Pinning only has an effect in its own view, Pinned (`orderPinnedJourneys`). Activity ignores it: a pinned Journey moves between Need you, Working and Idle like any other.

## What would be planned

1. Remove the Pinned view; a saved preference that names it opens Activity.
2. In Activity, the pinned Journeys come first, in the person's order, and do not move with their state: the state is said by the row's own glyph and lines, as today. Below them, Need you, Working and Idle keep their rules for the others.
3. Pin, unpin and the moves stay in the Journey's menu; the drag to reorder moves to the pinned block of Activity.
4. To decide with the Navigator, before building: what is pinned (Journeys, as today, or also a single conversation); whether the pinned block has a heading or only a mark on each row; whether a pinned Journey in motion also appears in Need you or Working (proposed: no, never twice).
5. Tests first: the order of Activity with pins, a pinned row that changes state and stays, the moves, and the migration of the saved view.

## Decisions (the Navigator, 2026-12-10)

- What is pinned is a Journey, not a conversation. A pinned Journey keeps, under its row, the conversations of the last hours, and has the same disclosure every Activity row has.
- A pinned Journey in motion is listed once, in the pinned block; its state is said on its own row.
- The pinned block has no heading; each of its rows carries the ◆ mark.
- An open row's full list takes the place of the last hours' lines; what is in motion keeps its mark there.
- The pin order is dragged in the pinned block of Activity; Pin, Unpin and the moves stay in the Journey's menu.
- One branch for CR365 to CR367, one commit each, validated together in the dev app. Built in the order CR365, CR366, CR367 (not the CR367-first order first proposed), so the views' state was rewritten once, not three times.

## Built

- `src/domain/journeyActivity.ts`: `groupJourneyActivity(journeys, pinnedJourneyIds)` puts the pinned Journeys first, in pin order, each once; the others keep Need you, Working and Idle and their rules. The CR289 hold knows the pinned block.
- `src/app/JourneyActivityList.tsx`: the pinned block has no heading, a rule under it, and ◆ beside each name; a pinned row is drawn by its own state (colour, line, clock, progress) and keeps its last-day lines and disclosure. Its rows carry `data-pinned-journey-id` and the drag handlers.
- `src/app/App.tsx`: the Pinned view is gone. The pin-order drag (`beginJourneyDrag(…, true)`) measures the pinned rows of Activity, uses the same `placePinnedJourney` rule and drop marks, and runs only while the search is empty; the click that ends a drag does not choose the Journey. The empty-state words that served Pinned are gone.
- Tests: `src/tests/cr366PinnedActivity.test.tsx`, written first and seen failing; tests that named the Pinned view rewritten. Frontend suite: as in CR365.

## Closed

Validated by the Navigator in the dev app on 2026-12-10, together with CR365 to CR367, and closed on their word ("pode fechar a CR365 a CR367"). Merged into `main` with `git merge --no-ff` as `84bb72ee`. On the merged result the frontend suite passed in a clean environment (460 files, 3927 passed, 11 skipped), with `tsc` and `npm run build` clean; the Rust suite was not run, as no Rust file changed. The branch `cr-365-367-sidebar` and its worktree were removed. Not pushed, not released.


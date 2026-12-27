[< RS037](index.md)

# CR432: Order the Collapsed Rail by Last Work

**Status:** implemented 2026-12-27 on branch `cr-432-rail-by-last-work`; awaiting the Navigator's validation in a dev build
**Difficulty (estimated):** small to medium: one list in place of two blocks on the rail, and the order it follows
**Driver:** Navigator
**Delivery:** branch `cr-432-rail-by-last-work`, not merged
**Requested:** by the Navigator on 2026-12-27, validating CR430 (the rail now draws personas as circles and Journeys as squares): "the ideal here would be the most recent order, by the date of the last run or change of the item on the collapsed sidebar".
**Manual:** the personas page (the collapsed column paragraph) and its Portuguese pair, in the same commit as the build.

## Friction

The collapsed rail is two blocks: the personas first, then the Journeys. The person who follows several things at once wants the one worked last at the top, whichever kind it is. With CR430 the shape already says which is which, so the blocks are no longer what tells them apart.

## What the Code Does Today (read 2026-12-27, not run)

- The personas are drawn by `PersonaRail` (`src/app/PersonaSidebarSection.tsx`), in the order `personasOnRail` gives (`src/domain/journeyActivity.ts`): Activity's groups, Need you, Working, Idle. A persona is there on the terms it is in Activity, and the open one stays.
- The Journeys are the `journey-list` below it, in the order `recent` when the sidebar is collapsed (`journeyListOrder` in `src/app/App.tsx`).
- The manual says the personas "come first" and the Journeys "as before" (`docs/manual/guide/personas.md`).

## What Is Wanted

- One column on the collapsed sidebar, personas and Journeys together, the one worked last first; the state mark, the shapes and the dots as they are.

## Decisions This Asks Of The Navigator (answered by the Navigator, 2026-12-27)

- **What "last" is:** the last turn sent (`lastWorkedAt`) alone. Creating or editing a Journey or a persona is not work and does not move it; neither does a state change.
- **Need you and Working above the rest:** no; recency alone decides, and the state is told by the mark on each tile.
- **The open item:** keeps the place its date gives it and is only marked.
- **Pinned Journeys:** on top, in the person's pin order (a persona cannot be pinned).
- **A persona with nothing to report:** stays out of the rail, as today.

The questions as first written:

- What "last" is: the last turn sent (`lastWorkedAt`), or also a state change such as an answer arriving or a failure. The Navigator wrote "last run or change".
- Whether Need you and Working still go above the rest, as in Activity, or recency alone decides.
- Whether the open item keeps its place or moves with the order.
- Whether a persona with nothing to report stays out of the rail, as today.

## Acceptance

- On the collapsed sidebar, personas and Journeys form one column in the order chosen, seen in a dev build by the Navigator in a rehearsal home, never the production home.

## Falsifier

A persona or Journey that was worked last is not at the top, or the expanded Activity list changes its order.

## What Was Built

- `orderRail` (`src/domain/journeyActivity.ts`): pinned first in pin order, then the latest `lastWorkedAt`, a tie of the same instant by name, and what has no date last in the order it arrived (so a Journey whose last turn predates the saved date keeps the place the Recent list gave it).
- One column: when collapsed, `PersonaRail` is drawn inside the Journeys' list and its box dissolves (`display: contents`); each persona tile and each Journey tile carries its place as a CSS `order`. The Recent dividers are not drawn on the rail.
- Which personas and which Journeys are on the rail did not change; only the order did. The expanded Activity list and the Personas tab are untouched.
- Tests: `src/tests/cr432RailOrder.test.tsx`, written first and seen red. The manual's personas page and its Portuguese pair say it.

## Not Done

- The Navigator's validation in a dev build in a rehearsal home. The agent has not seen the column drawn: the tile centring (`align-self`) and the scroll of the one list are set by the stylesheet and read, not run.
- The pinned Journeys at the top of the rail is a change of the Journeys' own rail, which listed recent first and pinned after.

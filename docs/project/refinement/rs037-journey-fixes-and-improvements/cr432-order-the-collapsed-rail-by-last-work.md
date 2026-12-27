[< RS037](index.md)

# CR432: Order the Collapsed Rail by Last Work

**Status:** captured 2026-12-27; nothing built
**Difficulty (estimated):** small to medium: one list in place of two blocks on the rail, and the order it follows
**Driver:** Navigator
**Delivery:** none yet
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

## Decisions This Asks Of The Navigator

- What "last" is: the last turn sent (`lastWorkedAt`), or also a state change such as an answer arriving or a failure. The Navigator wrote "last run or change".
- Whether Need you and Working still go above the rest, as in Activity, or recency alone decides.
- Whether the open item keeps its place or moves with the order.
- Whether a persona with nothing to report stays out of the rail, as today.

## Acceptance

- On the collapsed sidebar, personas and Journeys form one column in the order chosen, seen in a dev build by the Navigator in a rehearsal home, never the production home.

## Falsifier

A persona or Journey that was worked last is not at the top, or the expanded Activity list changes its order.

## Not Done

- Everything: nothing is built.

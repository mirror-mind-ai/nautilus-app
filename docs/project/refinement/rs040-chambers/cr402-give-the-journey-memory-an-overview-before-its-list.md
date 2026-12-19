[< RS040](index.md)

# CR402: Give the Journey Memory an Overview Before Its List

**Status:** done 2026-12-19; merged as `b10f9698` (code `787731bd`)
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** merge `b10f9698` into `main`
**Requested:** on 2026-12-19, after validating CR394: a plain vertical list is of little use for 150 or more memories in five kinds; the person who opens the view wants an overview of what the Mirror is keeping, not one memory. The Navigator asked that "New since the last visit" be included.

## Friction

The Journey Memory view (CR394) lists every memory as a block of several lines, grouped by kind. On a real Journey (a screenshot of 168: 14 commitments, 92 decisions, 41 learnings, 8 insights, 13 other) the screen shows about three memories at a time. The person does not look for a memory; they want to see the whole, and the list hides it.

## What Is Known

Read in the code on 2026-12-19, not run.

- Each memory carries kind, title, content, date, persona and the conversation of origin (`journeyMemory.ts`). The host reads up to 200 per Journey, newest first (`MEMORY_LIMIT_DEFAULT`), so 168 arrive whole; above 200 the view says it is truncated.
- Counts per kind and the grouping exist (`describeJourneyMemoryCounts`, `groupJourneyMemories`). Everything below can be computed in the app, with no Core change.

## Proposed Design (product-designer, accepted as the direction by the Navigator)

An overview first, the detail on demand.

- **A summary band:** a bar of proportional segments, one per kind, each also a filter; below it the rhythm by week, stacked by kind, with the latest week stressed; and the date of the oldest memory ("since …").
- **A board of one column per kind, titles only,** newest first, about eight per column and "+N more" at the foot; roughly forty titles on a screen against three today.
- **The detail beside, not below:** choosing a title opens its whole text in a side panel with date, persona and "Open the conversation", as the Field has its tree and its reader.
- **A kind in full:** "+N more" or a segment of the bar opens that column across the view, grouped by month.
- **New since the last visit:** memories that entered after the person last had this view open for that Journey are marked, with a count in the band and a filter. The last visit is a per-Journey fact kept like the other remembered views (`journeyViewMemory.ts`).
- **Compact layout:** the bar becomes a row of chips with the counts, and the board shows one kind at a time.

## Not Known

Whether the week chart earns its room next to the bar; what "last visit" means when the view is open while a memory arrives (the visit ends when the person leaves the view or the Journey); what a Journey with a handful of memories shows (probably the list, the overview needing a minimum); the persona as a second filter was left out on purpose, since it brings the identity layer forward; how the mark relates to RS041 (attention and unread), which keeps its own per-conversation mark; how the board reads in the light themes.

## To Plan When It Is Pulled

Start from the closed CR394. Draw the overview in the dev app with real data, such as the Journey of the Navigator's screenshot read from a copy of the home, and let the Navigator confirm the band and the board before building the detail panel and the "new since" mark, test first.

## Built (2026-12-19)

Test first: `src/tests/cr402JourneyMemoryOverview.test.ts` (11, the pure computations) and `src/tests/cr402JourneyMemoryPanel.test.tsx` (11, the drawing); both failed before the change. The project has no DOM harness, so the clicks are covered by the state a click reaches (an `initial` seam on the panel, used only by tests), not by clicking.

- **Band:** `N kept · since <oldest date>`; a bar with one segment per kind, wide in proportion, each a toggle that opens the kind in full; the weeks stacked by kind (shown only when there is more than one week, the last 26, the latest stressed).
- **Board:** one column per kind, eight titles newest first, "+N more" opening the kind across the view grouped by month, with "Back to all kinds". Titles only.
- **Detail beside:** a chosen title opens its whole text, kind, date, persona and "Open the conversation" at its side; one × closes it. The detail stacks under the board in the compact layout.
- **New since the last visit:** `memoryVisitedAt` per Journey in the preference file (`journeyViewMemory.ts`), read as the view is entered and replaced by the entry time. A first visit marks nothing. A dot marks each new title; "N new since your last visit" has "Only the new". A memory that arrived while the view was open shows as new next time, though it may have been seen; the visit is written on entry, not on leaving.
- **Compact layout:** the board's columns stack and the bar wraps; the detail goes under the board. Not the one-kind-at-a-time board the CR drew: the bar's toggles are the way to one kind.
- **Left out on purpose:** the persona as a filter. The kinds' colours are rgba so they read on the dark and the light themes; the new buttons opt out of the light themes' white ink and take `--light-text`.

Suite in a clean environment: 479 files, 4158 tests passed. `npm run build`: passed. Not seen running by the agent.

## Closed (2026-12-19)

Closed on the Navigator's word, without a report of the walk-through step by step. The Journey he validated on was a rehearsal one seeded with 168 synthetic memories (14 commitments, 92 decisions, 41 learnings, 8 insights, 13 other) in the rehearsal home, because no Journey of the dev app had many; the seed is marked `synthetic-cr402-` and removed by `/tmp/cr402-seed/undo.sh`. Merged with `git merge --no-ff` as `b10f9698`. On the merged result the build passed and the suite passed (479 files, 4158 tests) on the second run: the first run failed four tests by the known timeouts under load (the Pi install, the Linux route, the account check), each green when the suite was run again. Not reported as seen: the light themes, the compact layout, the "new since the last visit" marks after a second visit, and the Journey with few memories.


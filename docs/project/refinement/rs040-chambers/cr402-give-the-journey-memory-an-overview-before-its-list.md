[< RS040](index.md)

# CR402: Give the Journey Memory an Overview Before Its List

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

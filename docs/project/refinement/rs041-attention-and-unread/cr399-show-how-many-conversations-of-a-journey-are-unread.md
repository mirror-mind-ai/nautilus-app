[< RS041](index.md)

# CR399: Show How Many Conversations of a Journey Are Unread

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS041: the same "not read", at the Journey level directly.

## Friction

To see what is pending in a Journey the person has to open its conversations one by one. The Journey row says nothing about what is unread inside it.

## What Is Known

Read in the code on 2026-12-19, not run.

- The only attention signal today is the "Ready" of a finished turn. It lasts `JOURNEY_FINISHED_VISIBLE_MS`, five seconds (`journeyAgentStatus.ts`), and its state, `journeyFinishedAttention` in `App.tsx`, lives in memory for the session. Nothing about it survives closing the app.
- The Activity tab and the tree already draw a state per conversation row and per Journey (CR341, CR365 to CR368).

## Decisions Pending

To be taken when the CR is planned, not now.

- What counts as read, as in CR398: the Journey's number follows it.
- Whether a Journey shows a count or only a mark, and whether a collapsed Journey in the tree adds up what is inside it.
- Whether the number includes conversations the person marked as unread by hand (CR400).

## Not Known

How the Journey-level mark sits with the existing state of the row (working, finishing, failed); whether pinned Journeys at the top of Activity are treated the same.

## To Plan When It Is Pulled

After CR398. A rule that sums the conversations' unread state, test first, then the mark on the Journey in Activity and in the tree.

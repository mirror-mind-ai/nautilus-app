[< RS041](index.md)

# CR400: Mark a Conversation as Unread by Hand

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS041: this is the part that serves topics left pending that the person does not want to handle now, which the automatic mark alone does not solve.

## Friction

Opening a conversation to see what it is about already marks it read, and the topic is still pending. The person loses it again, because there is no way to say "I am not dealing with this now, keep it".

## What Is Known

Read in the code on 2026-12-19, not run.

- The only attention signal today is the "Ready" of a finished turn. It lasts `JOURNEY_FINISHED_VISIBLE_MS`, five seconds (`journeyAgentStatus.ts`), and its state, `journeyFinishedAttention` in `App.tsx`, lives in memory for the session. Nothing about it survives closing the app.
- The Activity tab and the tree already draw a state per conversation row and per Journey (CR341, CR365 to CR368).

## Decisions Pending

To be taken when the CR is planned, not now.

- Whether "unread" is the right name for what the person is asking: it may be a pending mark apart from reading, which does not clear by opening.
- Where the gesture lives: the row's context menu (the Activity tab has one, CR362), a key, or both.
- Whether the mark clears by itself when the person sends the next message, or only when they unmark it.
- Where the mark is kept, as in CR398.

## Not Known

Whether one state, unread, serves both the automatic and the manual case, or two states are needed so that a chosen pending topic is not mixed with a plain unseen answer.

## To Plan When It Is Pulled

After CR398. Settle the name and the states, then the gesture in the context menu and its rule, test first.

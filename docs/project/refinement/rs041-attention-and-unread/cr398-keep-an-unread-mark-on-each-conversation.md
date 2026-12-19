[< RS041](index.md)

# CR398: Keep an Unread Mark on Each Conversation

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS041: it is missing a "not read" per conversation that is not lost if the conversation was not clicked, and that persists when Nautilus is closed.

## Friction

An answer that arrives in a conversation the person is not looking at is signalled for five seconds, in the session only. If the person does not click the conversation in that time, or closes the app, nothing says there was something to read, and pending themes are lost.

## What Is Known

Read in the code on 2026-12-19, not run.

- The only attention signal today is the "Ready" of a finished turn. It lasts `JOURNEY_FINISHED_VISIBLE_MS`, five seconds (`journeyAgentStatus.ts`), and its state, `journeyFinishedAttention` in `App.tsx`, lives in memory for the session. Nothing about it survives closing the app.
- The Activity tab and the tree already draw a state per conversation row and per Journey (CR341, CR365 to CR368).

## Decisions Pending

To be taken when the CR is planned, not now.

- What counts as read: opening the conversation, having it visible for some time, or reaching its end. It decides whether a glanced conversation clears too early.
- Whether a turn that ends while the person is in another conversation counts as unread. It seems it should, and it is a new behaviour.
- Where the mark is kept: on the device (simple, does not travel between machines) or in Mirror (travels, and would need a change in the Core, which has its own authorization). The suggestion is the device first.

## Not Known

How the mark is stored and when it is written, so that it survives a crash; how a very long Journey with many conversations is read at start without slowing it; how it looks in the Activity tab and the tree.

## To Plan When It Is Pulled

Take the three decisions first. Then keep, per conversation, the moment the person last read it, and derive unread from the last message after it, a pure rule with its tests first, shown on the row.

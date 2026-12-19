[< RS039](index.md)

# CR392: Repeat Earlier Messages With the Up Arrow

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS039: the up arrow repeats the last messages.

## Friction

To send again, or to correct, something already sent, the person retypes it or copies it from the conversation. A terminal gives the last commands back with the up arrow, and this composer does not.

## What Is Known

Read in the code on 2026-12-19, not run.

- The composer handles only Enter on key down (`ComposerDraftInput.tsx:91`). It reads its text from the element and keeps no state (the component says so), so a history would be a new piece beside it.
- Nothing in the app keeps the messages a person sent as a list to walk through; the conversation holds them as turns.

## Not Known

Where the history comes from (the messages of the open conversation, of the Journey, or kept apart); whether the up arrow acts only when the field is empty or the cursor is on the first line, since a long draft also uses it to move; whether the down arrow comes back to the draft that was being typed; how attachments and a voice message count; whether it survives a restart.

## To Plan When It Is Pulled

Choose the source of the history and the rule for when the arrow walks it and when it moves the cursor, a pure function with its tests first, then the key handler. The draft being typed is never lost on the way back.

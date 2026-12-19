[< RS039](index.md)

# CR391: Cancel the Turn With Escape

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS039: cancel with Escape.

## Friction

Stopping a running turn takes a click on the Cancel button. A person typing in the composer has to leave the keyboard for it.

## What Is Known

Read in the code on 2026-12-19, not run.

- Cancelling is `cancelActiveRun` (`App.tsx`), reached from a button (`App.tsx:9242`). The composer's own key handling is only Enter (`ComposerDraftInput.tsx:91`); it has nothing for Escape.
- Escape already closes several menus and dialogs (`App.tsx`, the context menus, the persona screens, the usage window), each with its own listener.

## Not Known

What Escape should do first when something else is open (a menu, a dialog, the voice recording, a search): it must not cancel a turn the person meant to leave running; whether one press cancels or it asks again, since a turn is costly to lose; whether it works only with the composer focused or anywhere in the window; how it says it was cancelled.

## To Plan When It Is Pulled

Decide the order of what Escape closes, then a pure rule that says when Escape cancels, with its tests first, and the key handler on the composer using the existing cancel.

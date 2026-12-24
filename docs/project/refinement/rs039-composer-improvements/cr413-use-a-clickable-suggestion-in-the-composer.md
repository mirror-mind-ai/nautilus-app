[< RS039](index.md)

# CR413: Put the Suggested Next Step in the Composer

**Status:** captured 2026-12-22; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.

## Friction

The suggested next step the agent writes at the end of a turn can only be copied and pasted into the composer, to review before sending.

## Read Before Capturing (2026-12-22), Not Run

The briefing's `Next message` rule asks the agent to end a turn with one fenced block with no language tag, which Nautilus shows with a Copy button. The app's handling of that block was not read for this CR. Not run.

## What Is Wanted

The suggested block shows a second action, "Put in composer", next to Copy. It places the text in the composer without sending, and leaves the composer focused so the person can review and edit it.

## Verify Before Building

How the app finds the last fenced block of a turn, and whether the same block appears in older turns. Whether a block the composer already holds is replaced or appended to.

## Acceptance

Clicking the action puts the exact text in the composer and sends nothing; Copy still works; a draft already in the composer is not lost without a word.

## Falsifier

The action sends the message, or it overwrites a draft without asking.

## Not Done

- Everything: nothing is built.

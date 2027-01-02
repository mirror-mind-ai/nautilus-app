[< RS048](index.md)

# CR449: The Turn Defense, for a Window That Sleeps

**Status:** captured 2027-01-02; nothing built, to be implemented later
**Difficulty (estimated):** large, from the unknowns: it crosses the Door, the window and the phone, and part of it cannot be measured on one machine
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2027-01-02: add the turn defense as a CR of a new story for Pocket improvements, to be implemented later.
**Manual:** `guide/settings.md` (the Pocket tab) and its Portuguese pair, if the phone's states or the switch change what a person sees.

## Friction

A turn is driven by the app's window, in the frontend, and the Door's writes are handed to that window. An operating system can suspend the JavaScript of a window that is hidden or whose screen is off. A turn started from the phone can then stop without a word, and the phone keeps showing "running". The Pocket's own record (CV-021, 2027-01-01) decided not to measure the suspension limit and to defend instead; the defense does not exist yet, and alpha.51 ships without it. Turns longer than five minutes with the window hidden are unmeasured.

## What Is Known

- The turn engine depends on the window; moving it out of the window would be a rewrite (CV-021 decisions).
- The Door already keeps a message before handing it to the window and answers the phone with a state (`202 { messageId, state }`), with `waiting` after 20 seconds of no pickup (DS-005).
- A paired device starts read-only; writing is promoted on the computer (DS-002/DS-003).

## What Is Proposed (the decision of 2027-01-01, not yet built)

- **Honest state on the phone:** sent, running, waiting for the window, never a "running" that may be false.
- **The message is written in the Door before it is handed to the window**, de-duplicated by `clientMessageId`, so a message the window did not take is not lost and a resend does not double it.
- **`backgroundThrottling` as a lever**, pulled only if the suspension shows up in real use and only with the Navigator's authorization; not on by default.
- The exact suspension limit is not measured.

## Not Known

Which of the three parts already exist in DS-005's states and which are new; how Windows and Linux windows behave when hidden (unmeasured, and the Pocket now reaches them by DS-010); what the phone says when the window comes back and finds a half-run turn.

## To Plan When It Is Pulled

Read DS-005 to DS-007 for what the Door already records, write the decisions that remain to the Navigator with a recommendation, then test first on the states and the de-duplication. The lever is a separate act with its own authorization.

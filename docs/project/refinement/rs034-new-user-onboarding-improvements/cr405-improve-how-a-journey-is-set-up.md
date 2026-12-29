[< RS034](index.md)

# CR405: Improve How a Journey Is Set Up

**Status:** dismissed 2026-12-29: incorporated into [CR440](cr440-the-first-run-walk-journey-and-persona-creation.md), on the Navigator's word; the walk of CR440 named the friction (the first screens, the setup message and the New Journey form), and the first canvas of CR406 was dismissed with it on 2026-12-28
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21, when the Navigator reshaped RS034 around the first experience of a new person: "aprimorar o setup das jornadas".

## Friction

Not stated. The Navigator asked for the setup of Journeys to be better for a new person and named no case. What exists is CR375: any Journey can be set up, and set up again, with one idempotent message, an opening surface that says its step, and a Working Agreement (CV-017). What in it falls short for someone arriving for the first time is what this CR has to find first.

## What Is Wanted

Decided 2026-12-28 by the Navigator, when CR406 was folded in: the setup of a Journey also draws its first canvas, from the agent's own message. The setup's message asks the agent to draw `canvas.html` (or `canvas.md`) only when the Journey has no canvas yet, and never over one the person already has, since the setup message is idempotent and can be sent again with "Set up this Journey again". The canvas holds only what is already true: the Journey's name, the description the person wrote, and one line saying what is missing; nothing invented, no empty chart.

The rest is not decided. The first step is still to say what is wrong or missing, from the Navigator or from watching a new person set up a Journey, before any change is written. The first step is to say what is wrong or missing, from the Navigator or from watching a new person set up a Journey, before any change is written.

## Verify Before Building

- What a person new to the app sees from "Start and set up" to a Journey ready to work in, run end to end on a rehearsal home. Not run for this CR.
- What the first canvas says for a Journey with little in it, and whether its text is in the Journey's language (CV-017.DS-003).
- Which of the parts CV-017 left to the person (the folder, the briefing, the working agreement, the language) is hard to understand or to finish.
- Whether the answer is in the app's screens, in the message the agent receives, or in both.

## Acceptance

To be written once the friction is named, except for the canvas, which is fixed now. Tests first.

```text
Given a Journey with no canvas
When its setup message is sent
Then the agent draws the first canvas from the Journey's name, description and missing items only

Given a Journey that already has a canvas
When its setup message is sent again
Then the canvas is not drawn over, changed or removed
```

## Falsifier

A set-up Journey still has no canvas after its setup, or the setup overwrites a canvas the person had.

## Not Done

- Everything else in the set-up: nothing is built. The canvas rule above was decided on 2026-12-28.

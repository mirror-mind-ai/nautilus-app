[< Parent](../index.md)

# CV-015.DS-003.US-1 - The Persona Answers Knowing the Territory

**Status:** ✅ Done on 2026-12-22, validated by the Navigator with one reservation (see the DS), merged into `main` as `fa0a3f19` and the Core's RS014 into its `main` as `61d44307`, not released
**Type:** User Story

---

## User Story

In order to talk with a Role about everything I carry, not one project at a time,
As the Navigator,
I want a persona at its desk to know my Journeys in motion and where each one stands,
So that it weighs them without my explaining them, and tells me when a subject has no Journey yet.

## Outcome

In the dev app on the dev pin, the Strategist names the Journeys in motion and their stage without
being told, sees a stage change on its next turn, and proposes a Journey (or asks) for a subject that
has none; a Journey conversation carries no panorama. The rehearsal home is prepared with the test
guide's Journeys; the manual's first question is written with its Portuguese pair.

## Acceptance Behavior

```text
Given the rehearsal home with the prepared Journeys
When the Navigator asks the Strategist which front is closest to earning
Then it names Maestro and O Espelho with their stages, and not Livro Pausado as in motion

Given a subject that belongs to no Journey
When the Navigator brings it
Then the Strategist proposes creating one or asks where it belongs
```

## Scope

- The rehearsal home's preparation, the validation steps 1 to 4, the manual's first question.

## Out Of Scope

- Any change to the persona's surface.

## Validation

The Navigator, steps 1 to 4 of the test guide; the agent reads the Pi transcript for steps 3 and 4.

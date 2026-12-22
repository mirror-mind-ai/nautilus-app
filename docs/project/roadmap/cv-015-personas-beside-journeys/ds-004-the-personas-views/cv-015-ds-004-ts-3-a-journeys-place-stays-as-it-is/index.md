[< Parent](../index.md)

# CV-015.DS-004.TS-3 - A Journey's Place Stays as It Is

**Status:** 🔵 In progress: built in the first round on 2026-12-22 and validated; revised the same day after the Navigator's validation, waiting for the Navigator's approval of the revision
**Type:** Technical Story

---

## Technical Story

In order that a persona's views never move what a Journey shows,
As the app,
I want tests that pin a Journey's place before the revision and fence it after,
So that a Journey keeps its altitudes, its views, its Field and its view memory as they are.

## Outcome

The pins and fences of the first round (`784ba2fc`, `84695055`) stay. New pins, written before any change and green on the
current code: a Journey's switcher labels and order, its Field rooted at the registered folder and its tree remembered in
the Journey view memory. New fences after: the switcher's persona labels never reach a Journey; a persona's Desk tree is
never written to the Journey view memory; CR217's dialog keeps its fields, words and doors.

## Acceptance Behavior

```text
Given a Journey with the Field Chamber on
When its place is drawn after the revision
Then its views, labels, Field and remembered tree are as pinned before it

Given a persona's Desk with folders open
When the person leaves the place
Then nothing of it is written to the Journey view memory
```

## Scope

- Pins before the revision, fences after.

## Out Of Scope

- A Journey's behaviour.

## Validation

Vitest; the Navigator's step 9.

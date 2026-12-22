[< Parent](../index.md)

# CV-015.DS-004.TS-3 - A Journey's Place Stays as It Is

**Status:** 🟠 Implemented on 2026-12-22 (plan and mockup approved the same day) on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation
**Type:** Technical Story

---

## Technical Story

In order that giving a persona four views takes nothing from a Journey,
As the app's frontend,
I want a Journey's altitudes, its view memory and the outside doors to CR217's dialog pinned before any change and fenced after,
So that the persona's place grows beside the Journey's, not into it.

## Outcome

Written first: tests that pin a Journey's altitude switcher and operational views when no persona is selected, the keys
`journeyViewMemory` keeps, and the dialog that a persona's name beside an answer opens. After US-2: a fence that no persona
key reaches `journeyViewMemory`, that the dialog keeps its fields and doors, and that the place's Prompt no longer opens
it.

## Acceptance Behavior

```text
Given a Journey selected
When its header is drawn
Then its altitudes and operational views are as before

Given a persona's name beside an answer in a Journey conversation
When it is clicked
Then CR217's dialog opens, before and after this story

Given the persona's views used
When the Journey view memory is read
Then it holds only Journey ids
```

## Scope

- The pinning tests and the fences.

## Out Of Scope

- Any change to a Journey's views or to the dialog's behaviour.

## Validation

Vitest; the pinning tests fail on no line of today's code.

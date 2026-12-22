[< Parent](../index.md)

# CV-015.DS-003.TS-3 - The Journey Turn and Its Memories Stay as They Are

**Status:** ✅ Done on 2026-12-22, validated by the Navigator with one reservation (see the DS), merged into `main` as `fa0a3f19` and the Core's RS014 into its `main` as `61d44307`, not released
**Type:** Technical Story

---

## Technical Story

In order that a Journey behaves exactly as before while personas learn the territory,
As the app's test suite,
I want today's Journey turn request, learning request and Memory view targets pinned before any change,
and persona keys fenced away from every Journey-registry consumer after,
So that a regression on the Journey side fails a test instead of reaching the person.

## Outcome

Pinning tests written first, green on today's code: the Journey turn's context request, the learning
request (`learning_params`), a routed persona's memory in the Memory view, and `memoryConversationTarget`
for the Desktop conversation, the Journey's thread and Mirror history. Fences written after US-2: no
persona key reaches `listJourneyMemories` or a Journey view, and the learning request is one for both
subjects.

## Acceptance Behavior

```text
Given today's code
When the pinning tests run
Then they pass, and they still pass unchanged after US-2

Given a persona's memory being opened from a Journey's Memory view
When the app finds its way back
Then no call or Journey view receives a persona--<id> key
```

## Scope

- Pinning tests, then fences and source guards.

## Out Of Scope

- The Core's own fences (TS-1 carries them).

## Validation

Vitest and cargo, run before and after the app's changes.

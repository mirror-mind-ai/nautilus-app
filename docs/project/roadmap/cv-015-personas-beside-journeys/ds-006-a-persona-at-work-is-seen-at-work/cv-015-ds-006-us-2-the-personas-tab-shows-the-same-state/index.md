[< Parent](../index.md)

# CV-015.DS-006.US-2 - The Personas Tab Shows the Same State

**Status:** 🟠 Implemented: built on 2026-12-23 as `f557a5d6`, waiting for the Navigator's validation
**Type:** User Story

---

## User Story

As the Navigator working with a persona,
I want the persona's row in the Personas tab, and the place's header, to show the state Activity shows,
So that one persona is never working in one place and idle in another.

## Outcome

The Personas tab's row reads the same derived status as Activity, replacing the fixed idle mark, with the same animation
and accessible name; opening the answer of a finished turn clears Ready. What a persona's conversations did survives a
relaunch: last-worked times and worked conversations are kept under the persona's key and sanitized against the persona
list, never mixed into a Journey's recency (D5, D6).

## Acceptance Behavior

```text
Given a turn running in a persona's conversation
When the person opens the Personas tab
Then its row shows the animated mark and says it is working

Given a persona worked today
When the app is relaunched
Then its conversations are under its row in Activity

Given a persona that was deleted
When the app reads what it kept
Then nothing of it is shown
```

## Scope

- The row's mark, the persistence and its sanitizer.

## Out Of Scope

- Persona recency in the Journeys tab.

## Validation

The test guide's steps 2, 3 and 8.

[< Parent](../index.md)

# CV-015.DS-006.US-1 - See a Persona at Work in Activity

**Status:** 🟠 Implemented: built on 2026-12-23 as `b04c79a0`, waiting for the Navigator's validation
**Type:** User Story

---

## User Story

As the Navigator working with a persona,
I want the persona to appear in Activity while a turn runs in its conversations, and after it, as a Journey does,
So that I can leave the persona's place and still follow what it is doing.

## Outcome

A persona with a turn running, an answer not opened, a failed or interrupted turn, or conversations worked in the last day
is a row in Activity, derived by the same function as a Journey's, under the same groups, with the same animation, marks,
clock and "what it does now". Its conversations at work or worked today are drawn under it and lead to them. Choosing the
row opens the persona on its continuous conversation. A persona with nothing to report is not there (D1).

## Acceptance Behavior

```text
Given a turn running in the Strategist's continuous conversation
When the person opens Activity
Then the Strategist is under Working, animated, with what it does now

Given the turn ended while the person was elsewhere
When Activity is open
Then the Strategist says Ready until its answer is opened

Given a turn running in one of its specific conversations
When Activity is open
Then that conversation is a line under the Strategist's row and opens it

Given a persona with nothing running and nothing worked today
When Activity is open
Then it is not a row
```

## Scope

- Persona rows and their conversation lines, from the one derivation.
- Search filtering them by name.

## Out Of Scope

- Pinning a persona.

## Validation

The test guide's steps 1 to 7 and 11.

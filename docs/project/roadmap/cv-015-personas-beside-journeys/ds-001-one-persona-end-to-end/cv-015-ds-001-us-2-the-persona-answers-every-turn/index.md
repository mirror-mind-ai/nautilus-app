[< Parent](../index.md)

# CV-015.DS-001.US-2 - The Persona Answers Every Turn

**Status:** 🟡 Planned
**Type:** User Story (Part 2)

---

## User Story

As a person who wants to talk with one of my personas, not with a Journey,
I want every answer in a persona's conversation to come from that persona,
So that I choose the Role I talk with and keep talking with it.

## Outcome

In the persona's conversation, every answer is signed by that persona, whatever the subject of the
turn. The conversation opened on the skeleton in a rehearsal home is not carried over (a fresh
rehearsal home is used); from here on, the persona's conversation works in any home whose Core has the
changes, and is there again after a restart.

## Acceptance Behavior

```text
Given the Strategist's conversation on the real Core
When the Navigator asks about a subject another persona would be routed to
Then the answer still comes from the Strategist

Given a conversation with the Strategist
When the app restarts and the Navigator clicks the Strategist again
Then the same conversation is there

Given a Journey conversation
When a turn is sent
Then the doorman routes personas there as today
```

## Scope

- English copy for anything the swap changes on screen.
- The manual: on 2026-12-20 no page of `docs/manual/` covers personas (CV-019.DS-003 plans the user
  guide). If one exists when this story is built, it changes in the same commit, English first;
  otherwise the story's evidence says why no page changed.

## Out Of Scope

- Journal and Settings views (DS-004); specific conversations (DS-005).

## Validation

The Navigator opens the dev app on the dev pin, bound to a fresh rehearsal home, talks with the
Strategist across subjects, restarts, and opens a Journey to see it unchanged.

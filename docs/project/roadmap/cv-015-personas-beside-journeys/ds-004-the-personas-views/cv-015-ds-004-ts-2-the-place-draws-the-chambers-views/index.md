[< Parent](../index.md)

# CV-015.DS-004.TS-2 - The Place Draws the Chamber's Views

**Status:** 🔵 In progress: built in the first round on 2026-12-22 and validated; revised the same day after the Navigator's validation, waiting for the Navigator's approval of the revision
**Type:** Technical Story

---

## Technical Story

In order that a persona's place and a Journey's follow one rule,
As the frontend,
I want one pure model of which views a place shows, by its kind, the chamber and the desk,
So that the switcher draws both places and no view of a persona escapes the chamber's switch.

## Outcome

`src/domain/personaPlace.ts`, built in the first round as four views and their drafts (`7fda8366`), becomes: the label of
each position by place (Field as Desk, Canvas as Journal in a persona), the views a persona's place shows (Conversation,
Desk, Journal, Briefing; never Memory before D10, never Ariad), each shown only while the Field Chamber is on, and the
session's memory of a persona's view and of its Desk's tree. The drafts, their unsaved mark and their stale-save words are
removed.

## Acceptance Behavior

```text
Given the Field Chamber off
When the model is asked for a persona's views
Then it answers Conversation alone

Given the Field Chamber on
When the model is asked for a persona's views
Then it answers Conversation, Desk, Journal and Briefing, in that order

Given a persona's view remembered in the session
When the person returns to it
Then the model answers that view; a launch answers Conversation
```

## Scope

- The pure model and its tests on fakes.

## Out Of Scope

- Drawing. Any file.

## Validation

Vitest on the model.

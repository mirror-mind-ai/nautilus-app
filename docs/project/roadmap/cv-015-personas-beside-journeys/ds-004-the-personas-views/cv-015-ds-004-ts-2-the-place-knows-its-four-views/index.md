[< Parent](../index.md)

# CV-015.DS-004.TS-2 - The Place Knows Its Four Views

**Status:** 🟠 Implemented on 2026-12-22 (plan and mockup approved the same day) on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation
**Type:** Technical Story

---

## Technical Story

In order that the place's views are decided in one tested place and not across `App.tsx`,
As the app's frontend,
I want a pure model of the persona's place,
So that its views, what each shows by the desk's state, the remembered view and the drafts can be read and tested on fakes.

## Outcome

A domain module (`src/domain/personaPlace.ts`) holds the four views in order, the opening view, what Journal and
Settings show for a desk none, ready or gone (D8), the view remembered per persona for the session (D9), and the drafts of
Prompt and Settings kept per persona across a switch, with whether each is unsaved (D7). Pure, no storage.

## Acceptance Behavior

```text
Given a persona selected for the first time this session
When its place is drawn
Then it opens on Conversation, with Journal, Prompt and Settings beside it

Given a persona left on Journal
When the person comes back to it in the same session
Then Journal is shown

Given an unsaved change in Prompt
When the view switches and returns
Then the draft is there and Prompt is marked unsaved
```

## Scope

- The model and its tests.

## Out Of Scope

- Drawing the views (US-1, US-2). Persisting anything.

## Validation

Vitest on the model.

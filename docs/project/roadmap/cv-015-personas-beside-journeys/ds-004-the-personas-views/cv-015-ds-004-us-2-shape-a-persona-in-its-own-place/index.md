[< Parent](../index.md)

# CV-015.DS-004.US-2 - Shape a Persona in Its Own Place

**Status:** 🟠 Implemented on 2026-12-22 (plan and mockup approved the same day) on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation
**Type:** User Story

---

## User Story

In order to shape a persona where I talk with it,
As the Navigator,
I want its prompt in a Prompt view and the rest of it in a Settings view,
So that I neither leave its place nor open a dialog over our conversation to change who it is.

## Outcome

In the dev app, the place shows four tabs. Prompt edits the prompt alone with Save and Discard. Settings holds image and
name, description and routing keywords, the desk's folder with Open desk folder and Set up desk again, the briefing read
only, and Delete persona. Both are drawn from CR217's field components; the dialog keeps its doors. The manual's first
question changes and "Where do I change a persona's prompt, name or desk?" is added, with their Portuguese pair, and the
`covers:` header names the new files.

## Acceptance Behavior

```text
Given the Strategist's Prompt
When the Navigator changes a word and saves
Then only the prompt is sent, and the place stays open on Prompt

Given the Strategist's Settings
When the Navigator changes the description and saves
Then the Mirror's persona has it, and the prompt is untouched

Given Settings' Desk section
When the Navigator uses Open desk folder
Then the recorded desk opens in Finder
```

## Scope

- The four tabs, Prompt, Settings, the shared field components, the manual's questions and their pair.

## Out Of Scope

- The dialog's own fields and behaviour. Editing the briefing.

## Validation

Vitest on the views; the Navigator's steps 4 to 7, 9 and 10.

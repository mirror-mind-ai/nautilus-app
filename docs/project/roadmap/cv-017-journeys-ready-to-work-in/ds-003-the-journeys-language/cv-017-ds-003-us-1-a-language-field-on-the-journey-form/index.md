[< Parent](../index.md)

# CV-017.DS-003.US-1 - A Language Field on the Journey Form

**Status:** 🔵 In progress

Built on 2026-11-30 (`759f7656`, `4e58e00c` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** User Story

---

## User Story

As a person creating or editing a Journey,
I want to see and choose the language it works in,
So that its starting files, the app's sections of its briefing and the agent follow that language.

## Outcome

The create form has a Language field, filled with the default of US-2, and the create path passes it
to the starting files and to the briefing's sections, and keeps it for the Journey (TS-2) once the
Core accepts it. The edit form shows the language kept for the Journey. When the person changes it and
saves, the app rewrites its two sections in the new language through DS-002's write path, which
refuses when the briefing changed since it was read or holds neither section, and keeps the new
language only after that; the starting files and every section the agent wrote stay as they are. A
Journey with no language kept shows the field as not available, with one line saying that Journeys
made before this version are brought in later (DS-006).

## Acceptance Behavior

```text
Given the default for new Journeys is Brazilian Portuguese
When the person opens the create form
Then Language reads Brazilian Portuguese, and they can choose another

Given a Journey created in the dev app with Brazilian Portuguese
When its folder and briefing are read
Then they hold the Brazilian Portuguese texts, and the edit form shows Brazilian Portuguese

Given that Journey's language is changed to English in the edit form
When the person saves
Then the Language and Working Agreement sections are in English, the starting files and the agent's
  sections are unchanged, and the app says the two sections were rewritten

Given a Journey for which the app keeps no language
When the person opens its edit form
Then the language field is not available and nothing is written to its briefing
```

## Validation

Vitest on the form's parts and on the create and edit paths with fakes; the Navigator in the dev app.

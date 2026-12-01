[< Parent](../index.md)

# CV-017.DS-003.US-2 - A Language for New Journeys in Settings

**Status:** 🔵 In progress

Built on 2026-11-30 (`b3d7f0ac` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** User Story

---

## User Story

As a person whose system is in one language and who may want to work in another,
I want to choose the language new Journeys start in,
So that the app does not hold me to my system's language.

## Outcome

Settings, in the You tab, has "Language for new Journeys": "Follow the system" (naming the language
the system gives, through TS-1) or one of the app's languages. The line under it says that new
Journeys start in this language and that the app's own screens stay in English. Nothing is stored
until the person chooses.

This story replaces the former US-2 ("Know Before the Name Leaves the Machine"), dropped by the
Navigator on 2026-11-30 together with the translation by a model.

## Acceptance Behavior

```text
Given a person who never chose a language for new Journeys, on a system in Brazilian Portuguese
When they open Settings, You
Then "Language for new Journeys" reads "Follow the system (Brazilian Portuguese)"

Given they choose English
When they create a Journey
Then the create form's language starts as English

Given they choose "Follow the system" again
When the preferences are read back
Then no language is stored for new Journeys
```

## Validation

Vitest with `renderToStaticMarkup` on the Settings part and the preferences; seen in the dev app.

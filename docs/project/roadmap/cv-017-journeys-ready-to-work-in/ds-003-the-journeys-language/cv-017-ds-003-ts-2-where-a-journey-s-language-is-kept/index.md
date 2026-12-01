[< Parent](../index.md)

# CV-017.DS-003.TS-2 - Where a Journey's Language Is Kept

**Status:** 🔵 In progress

Built on 2026-11-30 (`dec664d2` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** Technical Story

---

## Technical Story

In order to know a Journey's language wherever the app needs it (the check, the canvas prompts, the
edit form and, later, DS-004's opening message),
As the app,
I want one place that holds it, and another for the default of new Journeys,
So that the app and the agent never read two different languages for the same Journey.

## Outcome

Both are kept in the app's preferences (`journey-preferences.json`, per home), as the Navigator
settled on 2026-11-30 (the plan's Decision 2): a structured value, never read back from the briefing's
text. The default for new Journeys is stored only when the person chooses one; absent means "Follow the
system". Each Journey's language is a code in a map by the Journey's id, beside its image, and a
Journey deleted from the registry loses its entry. A Journey with no entry has no language the app
knows, and the app keeps today's behaviour for it. The preferences stay on one device and one channel.

## Acceptance Behavior

```text
Given preferences saved without a language for new Journeys
When they are read back
Then the default is "Follow the system", and nothing was stored for it

Given the person chose German for new Journeys
When the preferences are saved and read back
Then the default is German (de)

Given Brazilian Portuguese kept for one Journey and a code the app does not carry for another
When the preferences are saved and read back
Then the first Journey's language is Brazilian Portuguese (pt-BR) and the second has none

Given a Journey that is no longer in the registry
When the preferences are sanitized against it
Then its language is gone with it
```

## Validation

Vitest over the preference parsing and sanitizing.

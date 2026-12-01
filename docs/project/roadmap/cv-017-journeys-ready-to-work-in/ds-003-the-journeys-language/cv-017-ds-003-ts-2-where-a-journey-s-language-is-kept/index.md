[< Parent](../index.md)

# CV-017.DS-003.TS-2 - Where a Journey's Language Is Kept

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order to know a Journey's language wherever the app needs it (the check, the canvas prompts, the
edit form and, later, DS-004's opening message),
As the app,
I want one place that holds it, and another for the default of new Journeys,
So that the app and the agent never read two different languages for the same Journey.

## Outcome

The default for new Journeys is kept in the app's preferences (`journey-preferences.json`, per home),
and only when the person chooses one: absent means "Follow the system". A Journey's own language is
kept where the plan's Decision 2 settles. Proposed: in the Language section of its briefing, the text
the agent reads every turn, which travels with the Mirror home to the installed app, the dev app and
another machine; the app reads it with the parser of TS-3. A Journey without that section has no
language the app knows, and the app keeps today's behaviour for it.

## Acceptance Behavior

```text
Given preferences saved without a language for new Journeys
When they are read back
Then the default is "Follow the system", and nothing was stored for it

Given the person chose German for new Journeys
When the preferences are saved and read back
Then the default is German (de)

Given a briefing whose Language section the app wrote in English or Brazilian Portuguese
When the app reads the Journey's language
Then it is that section's language

Given a briefing with no Language section, or one the app cannot read
When the app reads the Journey's language
Then there is none, and the callers fall back to what they do today
```

## Validation

Vitest over the preference parsing and over the reading of a briefing's language.

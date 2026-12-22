[< Parent](../index.md)

# CV-015.DS-004.US-3 - The Briefing in View, the Rest Behind a Door

**Status:** 🟡 Planned on 2026-12-22 in the revision after the Navigator's validation, waiting for the Navigator's approval
**Type:** User Story

---

## User Story

In order to read what the agent knows of a persona and to change the persona where I change a Journey,
As the Navigator,
I want its Briefing as a view and its administration behind the Journey's two doors,
So that a persona's place holds what I read and a door holds what I change.

## Outcome

The Briefing view draws the persona's briefing with `BriefingDocument`, read only, with ↻ and Set up desk again. The
persona's row menu gains Edit…, which opens CR217's dialog unchanged; the header's ⋯ shows Set up desk again… where a
Journey's shows Set up this Journey again…. The Prompt and Settings views of the first round are removed with their
drafts, `PersonaPlaceEditor.tsx` goes, and `PersonaScreen` returns to its form on `main` (D9). The manual's two
questions are rewritten with their pair.

## Acceptance Behavior

```text
Given the Strategist's Briefing
When the Navigator opens it
Then the briefing the agent wrote is drawn, read only, with ↻ and Set up desk again

Given the Strategist's row menu
When the Navigator chooses Edit…
Then CR217's dialog opens with the prompt, name, description, keywords, image and Delete

Given the Strategist's header ⋯
When the Navigator opens it
Then Set up desk again… stands where a Journey's Set up this Journey again… stands
```

## Scope

- The Briefing view, the two doors, the removal of Prompt and Settings, the manual's questions and their pair.

## Out Of Scope

- The dialog's own fields or words. Writing the briefing from the app.

## Validation

Vitest; the Navigator's steps 6, 7 and 10.

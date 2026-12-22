[< Parent](../index.md)

# CV-015.DS-004.US-3 - The Briefing in View, the Rest Behind a Door

**Status:** 🟠 Implemented: revision built on 2026-12-22 on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation (`e833393e`)
**Type:** User Story

---

## User Story

In order to read what the agent knows of a persona and to change the persona where I change a Journey,
As the Navigator,
I want its Briefing as a view and its administration behind the Journey's two doors,
So that a persona's place holds what I read and a door holds what I change.

## Outcome

The Briefing view draws the persona's briefing with `BriefingDocument`, read only, with ↻ and Set up desk again. Right-clicking
the persona's row offers Edit…, as a Journey's offers Edit Journey…, and opens the persona's form; one form creates and
edits a persona, CR217's edit and CR222's creation joined in two modes, as the Journey's dialog creates and edits a
Journey. The header's ⋯ shows Set up desk again… where a Journey's shows Set up this Journey again…. A persona's name
beside an answer in a Journey's conversation opens the persona's place on the view it was last on, as its row does. The
Prompt and Settings views of the first round are removed with their drafts and `PersonaPlaceEditor.tsx` goes (D9). The
manual's two questions are rewritten with their pair.

## Acceptance Behavior

```text
Given the Strategist's Briefing
When the Navigator opens it
Then the briefing the agent wrote is drawn, read only, with ↻ and Set up desk again

Given the Strategist's row, right-clicked
When the Navigator chooses Edit…
Then the persona's form opens to edit, with its id read only, the prompt, name, description, keywords, image and Delete

Given the Personas tab's ＋
When the Navigator clicks it
Then the same form opens to create, with the id typed and the image waiting

Given a Journey conversation where the Strategist answered, its place left on Journal
When the Navigator clicks its name beside the answer
Then the Strategist's place opens on Journal

Given the Strategist's header ⋯
When the Navigator opens it
Then Set up desk again… stands where a Journey's Set up this Journey again… stands
```

## Scope

- The Briefing view, the two doors, one form in two modes, the name leading to the place, the removal of Prompt and Settings, the manual's questions and their pair.

## Out Of Scope

- The persona's fields themselves. Writing the briefing from the app.

## Validation

Vitest; the Navigator's steps 6, 7, 10 and 11.

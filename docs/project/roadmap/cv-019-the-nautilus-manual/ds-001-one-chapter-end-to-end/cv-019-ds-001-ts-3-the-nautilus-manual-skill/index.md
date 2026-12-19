[< DS-001](../index.md)

# CV-019.DS-001.TS-3 - The `nautilus-manual` Skill

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order to route a question about the product to the right page without weighing on any turn,
As a Pi skill shipped with the app,
I want a description that says when it applies and a body that is an index,
So that the agent reads a chapter only when a question asks for it.

## Outcome

`SKILL.md`, name `nautilus-manual`: a description naming the questions it answers (installing, updating, where things live,
how the app behaves, what to do when it fails) and a body that lists the pages with paths relative to the skill's own
folder, tells the agent to answer from them, to name the page, and to say when the manual does not cover a question.

## Acceptance Behavior

```text
Given SKILL.md
When it is read by the test
Then the name is nautilus-manual, the description states what it does and when, and every path of the body exists in the staged resource

Given a turn built for a Journey
When Pi lists its skills
Then nautilus-manual is the only one
```

## Scope

- The text of the skill, in English; the agent answers in the Journey's language.
- The relative-path assumption is checked against Pi before the text is written; if Pi does not resolve a skill's relative
  references, this story stops and the Navigator is asked.

## Out Of Scope

- A line in `mirror-context.mjs` (rejected: it would weigh on every turn).

## Validation

The automated tests, and the Navigator's route of US-1.

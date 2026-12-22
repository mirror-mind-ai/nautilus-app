[< Parent](../index.md)

# CV-015.DS-004.US-2 - Work at a Persona's Desk

**Status:** 🟠 Implemented: revision built on 2026-12-22 on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation (`c9842dfe`)
**Type:** User Story

---

## User Story

In order to see and use what a persona keeps at its desk,
As the Navigator,
I want the persona's Desk to be what a Journey's Field is,
So that I browse its files, preview them, take one to the composer and follow a link from its conversation, as in a Journey.

## Outcome

The Desk view is the Field's `JourneyDocumentationBrowser`, rooted at the desk through TS-1, every action included. A link
in a persona's conversation to a file at its desk opens it in the Desk. The Desk's tree is remembered per persona for the
session. A persona with no desk, or a gone one, is said with the appendix's words and Start and set up or Set up desk
again.

## Acceptance Behavior

```text
Given the Strategist's Desk
When the Navigator expands work/ and opens a file
Then the file is previewed as in a Journey's Field

Given a Strategist answer naming a file at its desk
When the Navigator clicks it
Then it opens in the Desk

Given Writer, with no desk
When the Navigator opens its Desk
Then it says there is no desk yet and offers Start and set up
```

## Scope

- The Desk view, its link opening, its session memory, its no-desk and gone states.

## Out Of Scope

- Editing desk files in the app beyond what the Field already does. A persona's Memory.

## Validation

Vitest; the Navigator's steps 3, 4 and 8.

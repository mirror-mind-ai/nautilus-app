[< CV-015](../index.md)

# CV-015.DS-004 - The Persona's Views

**Status:** 🟠 Implemented: the first round was built and validated by the Navigator on 2026-12-22 (steps 1 to 10 passed); revised the same day at their request, the revision approved with corrections to D6, D7 and D10 ([plan](plan.md)) and built the same day, waiting for the Navigator's validation ([test guide](test-guide.md))

Pulled on 2026-12-22 at the Navigator's word ("Planeje em detalhes a DS-004 da CV-015"), the same day DS-003 closed
`done`. Planned in [the plan](plan.md), drawn in [the mockup](mockup.html), with [its test guide](test-guide.md). No
request to the Core: the story needs nothing of it.

---

## Outcome

A persona's place shows the views a Journey's shows, from the same switcher and in the same positions, named for what they
hold in a Role: Conversation; Desk, the desk's files, drawn by the Field's own browser; Journal, the persona's record;
Memory, ready and saying it is coming soon; and Briefing. One chamber, the Field Chamber, governs both places: off, each shows its conversation alone. The persona is
changed through the Journey's two doors, Edit… on its row's right-click and Set up desk again… in the header's ⋯; one
form creates and edits a persona, as one creates and edits a Journey. A persona's name beside an answer leads to its place. A Journey's place, its Field, its view memory and the dialog's doors stay as they are. A
persona's memories are read later (plan, D10).

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-004.TS-1](cv-015-ds-004-ts-1-the-desk-is-read-from-where-the-core-recorded-it/index.md) | The Desk Is Read From Where the Core Recorded It | Technical Story | The journal and every Field command resolve a persona's subject key to the desk the Core recorded; `open_persona_desk` goes | 🟠 Implemented |
| [CV-015.DS-004.TS-2](cv-015-ds-004-ts-2-the-place-draws-the-chambers-views/index.md) | The Place Draws the Chamber's Views | Technical Story | One pure model of the views a place shows by its kind, the chamber and the desk, and the session's memory of a persona's view | 🟠 Implemented |
| [CV-015.DS-004.TS-3](cv-015-ds-004-ts-3-a-journeys-place-stays-as-it-is/index.md) | A Journey's Place Stays as It Is | Technical Story | A Journey's views, Field, view memory and the dialog's doors pinned before the revision and fenced after | 🟠 Implemented |
| [CV-015.DS-004.US-1](cv-015-ds-004-us-1-read-what-a-persona-has-lived-with-me/index.md) | Read What a Persona Has Lived With Me | User Story | The Journal as validated, with ↻ for Reload and no Open desk folder; Memory ready and coming soon | 🟠 Implemented |
| [CV-015.DS-004.US-2](cv-015-ds-004-us-2-work-at-a-personas-desk/index.md) | Work at a Persona's Desk | User Story | The Desk is the Field's browser rooted at the desk; a link in the persona's conversation opens there | 🟠 Implemented |
| [CV-015.DS-004.US-3](cv-015-ds-004-us-3-the-briefing-in-view-the-rest-behind-a-door/index.md) | The Briefing in View, the Rest Behind a Door | User Story | Briefing as a view; Edit… and Set up desk again… as the doors; one form to create and edit; a persona's name leads to its place; Prompt and Settings removed | 🟠 Implemented |
| [CV-015.DS-004.US-4](cv-015-ds-004-us-4-one-field-chamber-for-journeys-and-personas/index.md) | One Field Chamber for Journeys and Personas | User Story | Settings names the Field Chamber, and its switch governs a persona's place as a Journey's | 🟠 Implemented |

## Order

TS-3's new pins first, green on the current code. TS-2 is pure and comes next; TS-1 is Rust and independent of it. US-4
gates the place by the chamber; US-2 needs TS-1 and TS-2; US-1 is a small change; US-3 removes what the revision removes.
TS-3's fences close after. The Navigator validates once, at the end of the story.

## Done Condition

The seven stories pass their tests, every suite is green on the branch, the manual's questions and their Portuguese pair
are current, and the Navigator validates the test guide's steps in the dev app and says to close it.

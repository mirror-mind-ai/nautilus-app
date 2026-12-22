[< CV-015](../index.md)

# CV-015.DS-004 - The Persona's Views

**Status:** 🟠 Implemented on 2026-12-22, plan and mockup approved by the Navigator the same day; built on the branch `cv-015-ds-004-the-personas-views` (worktree `~/.cache/nautilus-cv015`, `84695055`), waiting for the Navigator's validation in the dev app

Pulled on 2026-12-22 at the Navigator's word ("Planeje em detalhes a DS-004 da CV-015"), the same day DS-003 closed
`done`. Planned in [the plan](plan.md), drawn in [the mockup](mockup.html), with [its test guide](test-guide.md). No
request to the Core: the story needs nothing of it.

---

## Outcome

A persona's place shows four views where a Journey shows its altitudes. Conversation stays as it is. Journal draws the
`journal.md` of the desk the Core recorded, as the persona wrote it, read again when a turn of the persona ends. Prompt
edits the prompt alone, in the place. Settings holds the image and name, the description and routing keywords the Mirror
chooses it by, the desk's folder with ways to open it and set it up again, the briefing the agent wrote, and the deletion.
A persona without a desk keeps its Prompt and Settings. A Journey's place, its altitudes, its view memory and the dialog a
persona's name opens from a Journey conversation stay as they are.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-004.TS-1](cv-015-ds-004-ts-1-the-desk-is-read-from-where-the-core-recorded-it/index.md) | The Desk Is Read From Where the Core Recorded It | Technical Story | `read_persona_journal` reads `journal.md` through the bounded read on the recorded desk, and `open_persona_desk` opens that folder; neither takes a path from the frontend | 🟠 Implemented |
| [CV-015.DS-004.TS-2](cv-015-ds-004-ts-2-the-place-knows-its-four-views/index.md) | The Place Knows Its Four Views | Technical Story | A pure model of the four views, what each shows by the desk's state, the view remembered for the session and the drafts kept across a switch | 🟠 Implemented |
| [CV-015.DS-004.TS-3](cv-015-ds-004-ts-3-a-journeys-place-stays-as-it-is/index.md) | A Journey's Place Stays as It Is | Technical Story | Tests pin a Journey's altitudes, its view memory and the outside doors to CR217's dialog before any change, and fence persona keys away from the Journey view memory after | 🟠 Implemented |
| [CV-015.DS-004.US-1](cv-015-ds-004-us-1-read-what-a-persona-has-lived-with-me/index.md) | Read What a Persona Has Lived With Me | User Story | In the dev app, the Strategist's Journal shows its desk's journal as written, a new passage appears after the turn that wrote it, and a persona without a desk says so | 🟠 Implemented |
| [CV-015.DS-004.US-2](cv-015-ds-004-us-2-shape-a-persona-in-its-own-place/index.md) | Shape a Persona in Its Own Place | User Story | In the dev app, the Strategist's prompt is edited in its Prompt view and the rest in Settings, with the desk's folder, the briefing and the deletion there | 🟠 Implemented |

## Order

TS-3's pinning tests are written first, before any change. TS-2 is pure and comes next. TS-1 is Rust and independent of
TS-2. US-1 needs TS-1 and TS-2; US-2 needs TS-2. TS-3's fences close after US-2. The Navigator validates once, at the end
of the story.

## Done Condition

The five stories pass their tests, every suite is green on the branch, the manual's questions and their Portuguese pair
are current, and the Navigator validates the test guide's steps in the dev app and says to close it.

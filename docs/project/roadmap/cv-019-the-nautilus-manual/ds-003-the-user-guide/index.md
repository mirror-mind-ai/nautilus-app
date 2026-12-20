[< CV-019](../index.md)

# CV-019.DS-003 - The User Guide

**Status:** 🟡 Planned, 2026-12-20. The [plan](plan.md) waits for the Navigator's decisions. No branch yet.

## Outcome

The questions a person puts to the agent about using the app are answered from pages of the manual, not declined. After this story,
twenty of the twenty-five questions the manual does not cover today are covered, in `guide/` and `reference/`, each page written from
its sources, checked by the runner and read on GitHub. The five that are about a turn going wrong (Q21 to Q25) wait for DS-004.

## Candidate Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-003.TS-1 | The Skill Stops at the Manual's Edge | Technical Story | The skill's body says to add no advice where the manual is silent; the runner's judge checks it (the Q5 of the final run) |
| CV-019.DS-003.US-1 | What Stays on My Machine, and Where | User Story | Q6, Q7, Q8, Q9: privacy, uninstalling, where the state is kept (macOS and Linux), the Mirror home |
| CV-019.DS-003.US-2 | Journeys and Conversations | User Story | Q11 to Q15: the difference, Activity's "turn ended", compacting one while another works, titles, where I was |
| CV-019.DS-003.US-3 | Connecting a Provider and the Settings | User Story | Q26 to Q29: providers and where each credential is kept, voice, a Journey's image, the language of the starting messages |
| CV-019.DS-003.US-4 | The Agentic Field | User Story | Q16 to Q20 and Q10: what it is, pointing the agent at a file, Copy full path, opening a file or folder, the viewer, a pasted image |
| CV-019.DS-003.US-5 | What the App Does and What the Core Does | User Story | Q30: the boundary, with a link to the Core's own documentation and not a copy |

## Order

TS-1 first: it is small, and every chapter after it is measured with it in force. Then the chapters in the order the Navigator decides
(Decision 1 of the plan).

## US-3, 2026-12-20

`guide/settings.md` answers Q26 to Q29 from the code (Settings tabs, the provider and OpenRouter panels, the voice dialog, the
Journey image limits in `journey_appearance.rs`, the Language field). One run of the four, without the judge: all four read the
manual and their page, none searched the person's data. Reading the sources corrected two pages: voice's component is downloaded
from the update host, and Pi and Claude Code from the npm registry, which `what-stays-on-my-machine.md` and `docs/privacy.md`
left out. Voice is offered on macOS Intel and Windows only (the published manifest, read 2026-12-20). The install dialog says
"Settings → Voice" where the tab is "Sound & Voice", a small defect for a CR.

## US-4, 2026-12-20

`guide/the-agentic-field.md` answers Q10 and Q16 to Q20 from the code (`fieldFileActions.ts`, the browser's toolbar, the preview
bounds and kinds in `main.rs`, `pasted_image.rs`). One run of the six, without the judge: all read the manual and their page,
none searched the person's data. The tab is named **Field** in the interface, and "Agentic Field" is its toolbar's name. The code
corrected two Must say lines: the text bound is 1 MiB (the Must say gave only the image's 20 MiB), and **Open** opens the file in
the system's program, not in the viewer (selecting shows it there). Doc-only, marked in the page: the home folder written out in
Copy full path (CR323, not tried in the app) and the Windows and macOS paste behaviours (CR305).

[< CV-019](../index.md)

# CV-019.DS-003 - The User Guide

**Status:** ✅ Done, 2026-12-20, merged into `main` with `--no-ff` as `06baa776` after the Navigator read the chapters on GitHub and their two adjustments were made (the Journey Field, and what a Journey is). Suites on the merged result in a clean environment: frontend 4,315 passed (two stray `.tmp` render tests of the shared checkout, ignored by Git, fail and are not the repository's), Rust 719 passed. No push, release or publication of `main`.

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

## US-5 and the close run, 2026-12-20

`guide/what-the-app-and-the-core-do.md` answers Q30 from `docs/product/app-scope.md` (marked doc-only in the page), with the
Core's own repository linked and not explained. The app carries its own Core (`mirror-host/pin.json`, alpha.40 notes) and
installs its own Pi (`pi_install.rs`).

**The one run of the thirty with the judge** (`claude-haiku-5-5`): 12 pass, 17 review, 1 fail. The fail is Q21, by design. No
review names a fact the manual lacks, except Q11, whose answer said the manual "does not say more" than it does (an answer
defect, not the page's). The reviews ask for what a person does not read (CR numbers, "validated in a dev build", file names,
`.wav`) or for detail the answer left out. One is real: **Q6's Must say still frames the update check as the app's one request**;
the manual now lists the voice component and the npm downloads as well, so the Must say should be corrected. Under the simplified
measure a review does not block.

Before the close: DS-003's status in its index, CV-019's index and the canvas; the full suites on the merge result (frontend and
Rust, clean environment); `main` has moved on (CV-015 docs only, `git merge-tree` says the merge is clean).

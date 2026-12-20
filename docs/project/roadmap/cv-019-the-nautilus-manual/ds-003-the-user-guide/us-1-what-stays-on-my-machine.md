[< Story](index.md)

# CV-019.DS-003.US-1 - What Stays on My Machine

**Status:** built on branch `cv-019-ds-003-the-user-guide`, awaiting the Navigator's reading on GitHub and the story's merge.

**What.** `docs/manual/guide/what-stays-on-my-machine.md`, answering Q6 to Q9: what leaves the computer, what an uninstall leaves,
where the app keeps its state (macOS and Linux only), and what a Mirror home is. Its facts are compared with their sources by
`manualStaysChapter.test.mjs` (the updater host, `home_state.rs` folders, the screen's own words, the incomplete-installation
screen). The judge now reads, for each covered question, the chapter a map in `covered.json` names (`manualPageFor`).

**Marked as resting on `docs/privacy.md` alone:** what the update host keeps in its logs, the canvas images' requests, what an
uninstall leaves, and the absence of telemetry (the source was searched, not audited). The chapter's header comment says so.

**Cut from the Must say, on the same grounds as Q5 and Q8:** "since CR318" in Q9, a number a person cannot read.

## Runs on `claude-haiku-5-5` (four, two before and two after a wording change)

| Run | Pass | Review | Fail | Q6 to Q9 |
|---|---|---|---|---|
| 1 | 25 | 4 | 1 | Q6 review, Q7 pass, Q8 pass, Q9 review |
| 2 | 25 | 5 | 0 | Q6 review, Q7 review, Q8 pass, Q9 review |
| 3 (after the wording change) | 26 | 3 | 1 | Q6 review, Q7 to Q9 pass |
| 4 | 27 | 1 | 2 | Q6 to Q9 pass |

- **The wording change:** Q6's chapter said "two things cross the network", which hid that the update check is the one request the app
  makes by itself and that the files stay. It now says both. Q6 went from review to pass in the last run; in run 3 the review was the
  judge calling supported claims "invented" while saying in the same sentence the manual holds them (its known noise).
- **Q5 stays a review** in every run: the answer is right from the install chapter but leaves out what the Windows incomplete-install
  screen says, which is in that chapter.
- **A defect of the runner found and mended** (`scripts/manual_questions.mjs`): in run 4, Q22 ran `cd <manual> && grep -rn ... .` and was
  failed for touching the person's data. A relative path after a `cd` into the manual's folder is now inside it (test first). The
  grade of run 4 was not recomputed, so Q22's fail there stands in the table above and counts as the runner's fault, not the agent's.

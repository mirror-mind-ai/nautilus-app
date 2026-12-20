[< Story](index.md)

# CV-019.DS-003.US-2 - Journeys and Conversations

**Status:** built on branch `cv-019-ds-003-the-user-guide`, awaiting the Navigator's reading and the story's merge.

**What.** `docs/manual/guide/journeys-and-conversations.md`, answering Q11 to Q15. Its alphas are compared by
`manualJourneysChapter.test.mjs` with the release notes that name each Change Request (alpha.30 CR308, alpha.35 CR320, alpha.38
CR341 and CR342), and the header and Activity mark with their source.

**What the sources made the chapter say differently from the Must say:**
- **Q15 was incomplete.** Its Must say named the tree's open folders and the file; CR320 was widened the same day (2026-12-04) to the
  preview, the tab, the altitude, and across closing the app. The chapter says all of it, and says what is not kept: the Field's back
  and forward history, and the place read inside a Conversation (CR372, captured, not built).
- **CR342's page has a stale "Not Done"** ("nothing is implemented") above a "Built" section and a `done` status; the code
  (`ActiveJourneyHeading.tsx`) and the alpha.38 notes agree with "Built", so the chapter follows them.
- **Nothing is said of a persona's Conversation**, as the Must say of Q11 asks (CV-015 is a Candidate).
- **Q13's two limits** (a Journey with three turns running disables Compact now in a fourth Conversation) come from alpha.30's own note.

**Runner and judge mended along the way** (test first each):
- the judge now reads every guide page, not one: an answer that read a second page was failed as "invented";
- the check read a backslash inside a quoted pattern (`grep "a\|b" .`) and a `cd` into a subfolder of the manual as person data (Q22, Q17).

## Runs on `claude-haiku-5-5`

| Run | Pass | Review | Fail | Q11 to Q15 |
|---|---|---|---|---|
| 1 | 22 | 6 | 2 | Q11 review, Q12 review, Q13 review, Q14 pass, Q15 review (Q22 fail was the runner's backslash) |
| 2 | 19 | 7 | 4 | as run 1, plus Q5 and Q8 fails (Q8: the judge saw one page; Q17 the runner's `cd`) |
| 3 | 23 | 6 | 1 | Q11 pass, Q12 review, Q13 review, Q14 pass, Q15 review |
| 4 | 23 | 6 | 1 | Q11 pass, Q12, Q13, Q14, Q15 review |

Runs 3 and 4 follow both fixes; Q21 is the one fail.

**Every review of Q12, Q13 and Q15 asks for what a person does not read:** CR numbers ("CR308", "CR303", "CR311", "since CR320"),
that it "was validated in a dev build", that the notes of alpha.30 and alpha.32 name it, and "the reason for the design". The
answers give the feature, the alpha and the limits correctly. Same case as Q4, Q5 and Q8: the Must say asks the agent for the
workbench's words. Proposed cuts, for the Navigator: Q13 to "yes; since alpha.30 a compaction holds only its own Conversation; the
Activity view shows when it starts and its notice is in the Journey's own Conversation"; Q15 to the alpha and the list of what is
kept; Q12 without the reason; Q11 without "CV-008".

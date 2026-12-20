[< CV-019](../index.md)

# CV-019.DS-002 - The Questions Settled

**Status:** 🔵 In progress, 2026-12-20. The Navigator agreed to the four decisions of the [plan](plan.md) and set `claude-haiku-5-5` as the asked model. Branch `cv-019-ds-002-the-questions-settled`: TS-2 built (the runner and the judge); three runs recorded in [runs/](runs/). Open: the Navigator's decision on Q4, TS-1 (sources), the spread between runs, and the merge.

## Outcome

The thirty acceptance questions are the Navigator's, each one marked Settled against its source, and a runner asks them of the
agent the way the app does, one fresh conversation each, and records what came back. Run on the one chapter that exists, it tells
which questions the manual answers, which it honestly does not cover yet, and which it gets wrong. The later Delivery Stories
(DS-003 to DS-005) have then a measure to write toward, not a feeling.

## Candidate Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-002.US-1 | The Navigator Settles the Questions | User Story | The Navigator edits the thirty questions and their "Must say" lines; each carries Settled, or is cut or rewritten |
| CV-019.DS-002.TS-1 | Each Answer Checked Against Its Source | Technical Story | Every "to confirm" and every unread source (Q8 per system, Q26 Settings steps) is read, and the entry says what was read |
| CV-019.DS-002.TS-2 | The Runner | Technical Story | A script asks each Settled question of Pi in a fresh process, with the app's own turn flags and the manual's extension, and writes the answer, the page named and the tools it called |
| CV-019.DS-002.TS-3 | The First Measure | Technical Story | The runner on the DS-001 chapter: the table of covered, not covered and wrong, kept beside the questions |

## Order

TS-1 and US-1 can go together, a theme at a time. TS-2 does not wait for them: it runs on the questions already Settled
(Q6 is). TS-3 closes the story.

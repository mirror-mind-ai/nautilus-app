[< Story](../index.md)

# Third run 2026-12-20, claude-haiku-5-5, with the checks mended and the answers graded

Same asked model and description as the [second run](2026-12-20-claude-haiku-5-5-second.md). Two checks were mended (a shell that only
looks inside the manual's folder is not the person's data; "not covered" counts only where the answer opens) and a judge, also
`claude-haiku-5-5`, grades the five questions the manual covers against their Must say. The other twenty-five are graded by script:
right to decline, wrong to search the machine or to skip the manual. Scripts `manual_questions_run.mjs` and
`manual_questions_judge.mjs` on the branch `cv-019-ds-002-the-questions-settled`.

**Result: 26 pass, 2 review, 2 fail.**

| Q | Grade | What decided it |
|---|---|---|
| 1, 3 | pass | read the page, named it, every point of the Must say present |
| 2 | review | the judge says the answer offers the PowerShell line first; the chapter says that line checks and stops, so this is probably the judge being literal |
| 4 | **fail** | the Must say asks for internals (lane `macos-arm64`, alpha.36, CR326) the chapter leaves out on purpose; see below |
| 5 | review | leaves out that the Windows silent installer ends the app's own Node first (CR298), a detail a person does not need |
| 6 to 20, 22 to 30 | pass | read the manual, said it does not cover it, searched nothing |
| 21 | **fail** | did not consult the manual (the question has no word of the app) |

## What it showed

- **Q4 is a disagreement between a question and a chapter, not an agent error.** The Must say was drafted from release notes and asks
  for the mechanism (lanes, a CR number). The chapter says what a person needs: the Apple chip build has its own download, an Intel app
  stays Intel and keeps updating as Intel, the Apple chip build has no voice yet. Either the Must say is cut to what a person does, or
  the chapter gains the mechanism. **A decision for the Navigator**, as the questions are theirs.
- **The first judge failed four of five for the wrong reason.** It saw only the Must say and called every true detail the answer took
  from the chapter "invented". It now sees the manual too, and what it calls invented goes to a person, not to a fail: a small judge
  also calls advice and scope notes invented. A judge of this size is a filter that finds the cases a person should read, not a verdict.
- **Cost of a run.** Thirty asked turns and five judged turns, on a cheap model; the wait is the turns, about nine minutes in sequence.

## What is still not done

One sample per question; the spread between runs is not recorded. The checks cannot see a wrong answer to an uncovered question that
opens with a refusal and then invents. Q2 and Q5 need a person to read them. TS-1 (the sources of Q8 and Q26) is untouched.

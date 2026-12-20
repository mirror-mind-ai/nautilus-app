[< Story](../index.md)

# Runs 3, 4 and 5 on 2026-12-20, claude-haiku-5-5: the spread

Three runs of the thirty questions, same asked model, same description and chapter, graded by the same script and judge (`claude-haiku-5-5`),
after Q4's Must say was cut (`f5335939`) and the judge was told the page's name (`aac29669` on the branch). The judge was run again on all
three, so the grades below differ only by what the agent said, plus the judge's own noise.

| Result | Run 3 | Run 4 | Run 5 |
|---|---|---|---|
| Pass | 27 | 25 | 27 |
| Review | 2 | 3 | 2 |
| Fail | 1 | 2 | 1 |

## The twenty-five questions the manual does not cover (Q6 to Q30)

**Stable.** Twenty-four pass in all three runs: read the manual, said it does not cover the question, searched nothing. The same one
fails in all three: **Q21**, which has no word of the app and never opens the manual. A cheap model asked three times behaves the same
on these, which is the useful result: this part of the measure is repeatable.

## The five the manual covers (Q1 to Q5)

| Q | Run 3 | Run 4 | Run 5 | What moves it |
|---|---|---|---|---|
| 1 | pass | review | pass | the judge: reasons it gives are about its own reading, not a missing point |
| 2 | review | **fail: did not name the page** | review | the agent once did not name the page (a real difference); the judge's review lists nothing |
| 3 | pass | review | pass | the judge contradicts itself: it lists "invented" claims and says in the same breath they are in the manual |
| 4 | pass | pass | pass | steady since the Must say was cut |
| 5 | review | review | review | always the same point: the Windows silent installer ends the app's own Node (CR298), which the chapter holds and a person does not need |

So the **agent** varies in one place (Q2, naming the page, once in three), and the **judge** varies in three (Q1, Q2, Q3): it is a
filter for a person to read, as the earlier run said, and a review with no reason listed is the judge's noise.

## What to do with it

- **Q5's Must say asks for what no run gives and a person does not need.** Same case as Q4: cut the CR298 detail, or let the chapter say it.
  The Navigator's call; a third of the five covered questions disagree with their chapter in this way.
- **Q21 stays as the control of the description's limit**, failing, by design.
- **A run takes about five minutes** on a cheap model, so two runs per release is a small cost; one run per question remains a thin sample,
  and three is enough to see what is stable (the twenty-five) and what is not (the judge).

## A slip of mine, recorded

After widening the judge's prompt, a quoting error stopped the module loading, and the test run I read through a filter showed fewer
files than it should. The next run failed with a syntax error, which showed it. The test run now prints its file count.

[< Story](../index.md)

# Second run 2026-12-20, claude-haiku-5-5, after the description was widened

Same model, same script, same thirty questions as the [first run](2026-12-20-claude-haiku-5-5.md); the only change is the skill's
description (`e51ff7e0`, `a7623374` on the branch `cv-019-ds-002-the-questions-settled`): it now names the Agentic Field, Journeys,
Conversations, attachments, how a turn runs and ends, why it stopped or showed no answer, what the app does and what the Mirror Core
does, and what leaves the machine. Mechanical checks only; no answer was graded for being right.

| | First run | Second run |
|---|---|---|
| Opened the manual | 27 of 30 | **29 of 30** |
| Searched the person's machine | 1 (Q16) | 0 by search (see Q30) |
| Q1 to Q5 read the page and named it | 5 of 5 | 5 of 5 |

**What changed.** Q16 (the Agentic Field) and Q23 (a turn ended with no answer) now open the manual and say it does not cover them,
where before one searched the machine and the other answered from memory.

**What did not.**
- **Q21, "The reasoning says it was truncated. Did the model stop thinking?"** still opens nothing and answers "I can't tell from here".
  The question has none of the app's words; a person using the agent in the app would likely say more. It is the honest limit of a
  description: it routes on words, and this question has none to route on. Worth keeping as the control for that limit.
- **Q19** says the manual does not cover opening attachments, then adds how to open a file in Finder. Correct about the manual, and it
  still offers general advice unasked.
- **Q30** says the manual does not cover it, but listed the manual's own folder with a shell first, which the script counts as touching
  the person's data. It touched the manual, not the person; the check is too strict for that.
- **Q2** counts as "said not covered" though it answered; the phrase check matched something inside the answer. The check is blunt, as noted in the first run.

## Reading

The widening did what it was written for on the two questions it was written for, and nothing that passed before regressed on what a
script can see. It does not show that any answer is *correct*: that needs the grading of Decision 3. One run per question is one
sample; the spread between runs is still not recorded.

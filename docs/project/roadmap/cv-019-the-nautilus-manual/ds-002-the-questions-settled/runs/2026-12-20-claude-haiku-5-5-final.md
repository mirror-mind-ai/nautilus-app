[< Story](../index.md)

# Final run 2026-12-20, claude-haiku-5-5, after Q5 and Q8 were cut

The sixth run, taken after the Must say of Q5 and Q8 were cut to what a person needs and the manual can affirm (`9398c0e2`), with the
judge told the page's name. Same model, description and chapter as runs 3 to 5.

**Result: 28 pass, 0 review, 2 fail** (runs 3 to 5: 25 to 27 pass, 2 to 3 review, 1 to 2 fail).

- **Q6 to Q30 except Q21:** all twenty-four pass again.
- **Q21:** fails, as in every run, by design.
- **Q1 to Q4:** pass.
- **Q5: fail, and a real difference in the agent.** It answered correctly (the note quoted word for word, named the page) and then added two
  things of its own: that on macOS it is "worth reopening the app manually from Applications once", and an offer to look at the app's
  logs and files. The manual says neither, and the first sits against the note it had just quoted (do not open it again until the process
  ends). The judge failed it for those two claims. In runs 3 to 5 this question was a review for a missing detail, so this is one
  sample of the agent adding advice where the manual is silent: the same habit as Q19 in the second run.

## What the six runs say, together

The thirty questions measure two things well: the manual is consulted and declines when it has no page (the twenty-four, stable in
every run), and the covered answers read the page and say what it says. They do not stop an agent from adding a plausible next step where
the manual ends. That is a property of the skill's body (it says "do not answer from memory as if the manual did"; it does not say "and
do not add advice"), and is the first thing to look at in DS-003, when more pages exist.

## Closing

Run in the worktree `~/.cache/nautilus-cv019` on the branch merged with `main`: frontend 4272 passed (493 files), Rust 719 passed, clean
environment. The result is within what runs 3 to 5 showed (one to three fails, Q21 always among them), so the story closes on the
Navigator's word of 2026-12-20.

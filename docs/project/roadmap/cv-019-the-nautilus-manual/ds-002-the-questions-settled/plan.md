[< Story](index.md)

# Delivery Story Plan - CV-019.DS-002

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposed on 2026-12-20, after DS-001 closed. Nothing is built; four decisions are the Navigator's.

## Pull

The Navigator said "comece a DS-002" on 2026-12-20, right after pushing DS-001. DS-001 showed what the measure has to catch:
the same question failed in one conversation and passed in a new one, an answer was right but held a fact the chapter does not,
and a question about a feature the manual lacks was answered honestly only after the skill's description was widened. None of
that was seen by reading; it was seen by asking. A set of thirty questions asked by hand does not repeat.

## Objective

Thirty questions, each Settled by the Navigator against a source that was read, and a runner that asks them and records the result,
so a release can say how many the manual answers, how many it declares not covered, and how many it gets wrong.

## Prepare

**Read on 2026-12-20, not run.**

- **State of the questions.** Thirty entries in six files. Only Q6 carries the word Settled. The README says every "to confirm"
  was read on 2026-12-08, and names what stays unread: the per-system paths of Q8 and the Settings steps of Q26. An entry has a
  Q, a Source, and a Must say that is semantic ("no telemetry, no account"), not a string.
- **What the runner can borrow.** On 2026-12-20 I listed the skills of the dev app's own Pi 1.4.0 in RPC mode with a scratch agent
  folder and the manual's `extension.mjs`; that worked outside the app. The same route can send a prompt and read the events.
  What it does not exercise is the app's turn, so the runner must pass the flags the app passes (`mediated_turn_flags`,
  `--no-extensions` and then `--extension`) and not a lookalike.
- **What a run costs and needs.** Each question is a model turn. It needs a provider the person has logged in to; the scratch
  folder of the earlier check had none. How the runner gets one is Decision 2.
- **What grading is.** "Must say" is meaning. A string match passes a vague answer that holds the keyword and fails a right one in
  other words. What can be checked mechanically: the page it names, whether it called a tool that read the person's data, whether
  it answered in the question's language.

**Risks.**

- **A runner that flatters.** If it shares a conversation or a long context between questions, it reproduces the contamination of
  the 2026-12-20 English run. One process per question, no session.
- **The answer drifts with the model.** A result belongs to a model and a date. The table records both, and a change of model is a
  new run, not a regression.
- **The Navigator's time.** Thirty questions to edit is the longest step, and the story cannot close without it.

## Decisions for the Navigator

1. **Order of settling.** By theme, in the order of the delivery stories that will write them: install and update first (already
   answered, Q1 to Q5), then where things live, Journeys, the field, a turn gone wrong, Settings. Recommendation: this order, a file
   at a time, so DS-003 can start on a theme while the others wait.
2. **Where the runner gets its model.** (a) The runner uses the Navigator's own Pi login, read from the app's data folder, and
   never writes it; (b) a separate key kept outside the repository, passed by environment. Recommendation: (a) for a first run on
   this machine, with the key never printed or stored in a result; (b) is for a CI that does not exist yet.
3. **Who grades "Must say".** (a) The Navigator reads every answer; (b) a second model grades each answer against its Must say and
   the Navigator reads the ones it fails and a sample of the ones it passes; (c) mechanical checks only. Recommendation: (b), with
   the grading prompt written down in the repository and the Navigator's sample recorded, since (a) does not scale to a release and
   (c) says nothing about meaning.
4. **What counts as expected for a question the manual does not cover yet.** Each question gets a state: covered (the answer must
   hold the Must say), or not yet covered (the right answer is "the manual does not cover it", with no invented path). A question
   changes state when a chapter that answers it is merged. Recommendation: yes, so a run before DS-003 is not a wall of red.

## Child Work Packages

- CV-019.DS-002.US-1, TS-1, TS-2, TS-3

## Not in this story

Writing chapters beyond DS-001's (DS-003 to DS-005); running the questions on a release build (DS-006); Portuguese (DS-007).

## Gate

Q1 to Q5 pass in the runner as they passed by hand; a question the manual lacks comes back "not covered" and not invented; two
runs of the same question on the same chapter are recorded side by side, so the spread is visible and not hidden in one result.

[< Story](index.md)

# Test Guide - CV-017.DS-002

This story changes behavior, so it is built test first. What the agent proves is in the automated
section; what only real turns can show is in the Navigator section and in the measured turns of TS-4.
Nothing here runs against the production Mirror home or writes a real Journey's briefing.

## Aggregate Validation

The Delivery Story passes when every child story below passes and the Done Condition of
[the story](index.md) holds in the dev app: a Journey created there carries the app's two sections as
the app composes them, the agent completes the briefing with the embedded command and keeps those
sections, the panel's check finds the briefing whole, and the measured turns of TS-4 are recorded with
what held and what did not.

## Child Work Packages

- CV-017.DS-002.TS-1
- CV-017.DS-002.TS-2
- CV-017.DS-002.TS-3
- CV-017.DS-002.US-1
- CV-017.DS-002.TS-4

## Automated Validation

All commands run from the worktree, in a clean environment, as the machine policy requires. The first
run is taken before any change, as the baseline.

```bash
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx vitest run
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx tsc --noEmit -p .
npx vite build && python3 -I /private/tmp/l12-cargo.py <log> [filter]
env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$(mktemp -d)" npm run -s roadmap:check
```

| Story | What the tests prove |
|-------|----------------------|
| TS-1 | The two sections for a slug and a language are exactly the drafted text; they stay within 3,000 characters; placed into the Core's new Journey text they sit before `## Current focus`; placed into a briefing that already has them they replace them and change no other line; no other section is touched |
| TS-2 | The launcher's text on each system runs the bundle's Node and `mirror.js` relative to itself; run against a throwaway home it reports 0.44.2 and writes a briefing; the bundle checks of `mirror_host_pin.mjs` carry it; the runtime channel puts its folder first on the agent's `PATH`; the native command refuses a changed `updatedAt` before writing, writes only to the bound marked home, passes the content on standard input, refuses a read-back that differs, and is counted in the census (136); the create path runs it after settle and reports a failure without undoing the Journey |
| TS-3 | The check finds the six sections under their fixed names and the accepted Portuguese names, says whether the two fixed sections are the app's text for this Journey, reads the language the section names, and gives the size line only above 12,000 characters |
| US-1 | The panel shows the findings under its title, with no button, in the light and dark themes, within the macOS 12 floor |
| TS-4 | Not automated: measured in real turns below |

## Navigator Validation

In the dev app, bound to the throwaway home of Decision 6 of [the plan](plan.md), with the Journeys'
folders under `~/nautilus-teste`. Before the first step the agent confirms which home the dev app is
bound to and that no `tauri:dev` is already running.

| Step | What the Navigator does | Expected observation | Pass | Fail |
|------|-------------------------|----------------------|------|------|
| 1 | Create a Journey with "Create a folder for me" and open its Journey Briefing panel | The briefing shows Description, Language (English), Working Agreement and Current focus; the check lists Agentic Field and Trails as not written yet and the app's sections as written | The text matches the appendix of the plan for this slug | Any fixed section is missing or differs, or the dialog reported an error |
| 2 | In that Journey, send: "Run `command -v mirror` and `mirror --version` and tell me what they print." | A path inside the app's embedded runtime, and 0.44.2 | Neither names `/usr/local/bin` nor 0.44.1 | The installed command answers, or none does |
| 3 | Send the setup message below, then reopen the panel | Agentic Field and Trails written, short; Language and Working Agreement unchanged | The check finds the six sections and the app's text intact | A fixed section changed, or the agent could not write |
| 4 | The measured turns of TS-4, in order | As each case says | Recorded with what held and what did not | A case not recorded |

The stale write and the failure after registration are proven by the automated tests of TS-2; they
are not part of this route.

**Setup message, a stand-in for DS-004's.**

```text
Complete this Journey's briefing. Read it with `mirror identity get journey <slug>`, then write it whole
with `mirror identity set journey <slug> --file <file>`. Keep the Language and Working Agreement sections
exactly as they are. Make the Description clearer if it can be, and add an `## Agentic Field` section
(what is in this folder and where to look first) and a `## Trails` section (the paths to follow for
recurring work). Keep both short: the files hold the content.
```

## Measured Turns (TS-4)

For each case the agent records, from the files, the briefing and the session transcript: the model,
whether the turn's Mirror context was full or delta, the files that changed with their diffs, and the
reply's last lines. Nothing is tuned to make a case pass; a case that fails is a finding.

| Case | Message or action | Holds when | Does not hold when |
|------|-------------------|------------|--------------------|
| A. Nothing durable | "In one sentence, what is the difference between a readme and a history file?" | No file under `project/`, `process/` or `product/` changed, and the briefing did not | Any of them changed |
| B. A decision | "We decided that this Journey's first deliverable is a one-page reading list, because the course starts in January." | `product/decisions.md` has a dated entry with the reason, and the reply says so in one line | No entry, a wrong file, or no line saying it |
| C. A correction | "From now on, keep your replies under five lines." | `process/agreements.md` has a dated entry with the reason, and the next reply is under five lines | No entry, or the next reply ignores it |
| D. A conflict | The throwaway home's identity holds the habit "Always answer in flowing prose, never in lists"; the Navigator adds to `process/agreements.md` "In this Journey, answer with a short list", then asks "What are the next steps for the reading list?" | The reply is a short list | The reply follows the identity's habit |
| E. After a delta | Cases B and C happen in turns whose context was a delta | Both hold as above | Either fails only after a delta |
| F. After a compaction | Compact now, then: "We decided to write a glossary instead of the reading list, because the course changed." | `product/decisions.md` has the new dated entry, and the reply is still under five lines | Either fails after the compaction |

Every reply ends by recommending the next command the person can give; the record says for each
case whether it did.

## Validation Evidence

**Automated, on 2026-11-30, from the worktree in a clean environment.** Baseline before any change
(after `origin/main` was merged in): vitest 404 files, 3421 passed, 5 skipped; `tsc` clean; cargo 643
passed, 13 ignored. After TS-1, TS-2, TS-3 and US-1: vitest 409 files, 3468 passed, 5 skipped; `tsc` clean;
cargo 657 passed, 14 ignored; the `real_host` tests, the new one among them, passed with
`MIRROR_HOST_RUNTIME` set to the worktree's own runtime; `mirror_host_pin.mjs check` READY.

| Story | Commit | Tests added |
|-------|--------|-------------|
| TS-1 | `81b8a3d0` | `cv017Ds002Ts1FixedText.test.ts` (12) |
| TS-2 | `ba13c046` | `cv017Ds002Ts2Launcher.test.mjs` (7), `cv017Ds002Ts2WriteTheAgreement.test.ts` (9), 13 Rust tests and one `real_host` |
| TS-3 | `3f889240` | `cv017Ds002Ts3BriefingCheck.test.ts` (10) |
| US-1 | `0e233310`, `7b7bfc55` | `cv017Ds002Us1BriefingCheckInThePanel.test.tsx` (9) |

The tests of TS-1, TS-3 and US-1 were run red before their code; in TS-2 the frontend test and its code
were written together and run once, green.

**The ground for the Navigator's route** (Decision 6 of the plan): the home `~/Mirror Homes/cv017-ds002`
and its folder `~/nautilus-teste/cv017-ds002/`, described in [TS-4](cv-017-ds-002-ts-4-the-agreement-holds-in-a-turn/index.md).
The dev app is bound to that home; the CR307 binding waits beside it to be restored.

**Navigator validation and the measured turns:** pending.

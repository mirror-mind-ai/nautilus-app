[< Story](index.md)

# Delivery Story Plan - CV-019.DS-006

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposed on 2026-12-20, after DS-004 closed and `main` was pushed (`3b0b7418`). Nothing is built.

## Objective

Make the maintenance rule of DS-001 checkable, in the measure the Navigator simplified on 2026-12-20: structural tests, no
repeated rounds. Four technical stories, each a script or a test with its own red test, and none changes a page.

## Prepare

- **What exists already.** The rule in `AGENTS.md`, the Manual line in `collaboration-protocol.md`, `manualMaintenanceRule.test.mjs`
  (the rule is written, the `covers:` files exist), `manualGuideStructure.test.mjs` (index, skill, links, alphas with notes, no
  brand, for every shipped page), `manualResource.test.mjs` (every shipped part is declared in the bundle), the runner and the
  judge. DS-006 adds what compares the manual with a change, and what runs at a release.
- **What the data allows today.** Of 405 CRs, 3 carry a Manual line, because the rule began on 2026-12-19. The checks apply from
  the rule's date, not backwards; an old CR is never reported.
- **What it will not do.** It does not prove that a sentence is true. A plausible sentence that becomes false while no covered file
  changes is caught only by reading, which the Navigator does every few releases, and by the acceptance questions.

## Scope, in order

1. **TS-1, `covers:` against the diff.** A pure function takes the changed paths of a branch (against `origin/main`) and the
   `covers:` of every page, and returns the pages that cover a changed path while no page that covers it changed. A script prints
   them; `npm run` entry; a warning, never a failure (a page is often right unchanged). Red test on a fixture of paths.
2. **TS-2, the Manual line at release.** `release_deploy prepare` reads the CRs named in the release notes of the version, and
   lists those from the rule's date on without a `**Manual:**` line. It prints, and the confirmation payload carries the list; it
   blocks nothing (the Navigator reads it, as he reads the rest of the confirmation).
3. **TS-3, the checkable facts.** The facts today live in per-chapter tests. One test over every shipped page reads: every host
   against the updater configurations, every "macOS 13" style floor against `config/`, every file name in backticks that sits in
   the app's data folder against the Rust constants, every alpha against its notes (already done). A new page needs no new test.
4. **TS-4, the questions at a release.** A step in `docs/release/versioned-macos-release.md`: before `prepare`, run
   `manual_questions_run.mjs` and the judge on the dev build and read the reviews that name an invented fact. By hand, once per
   release; a failure is the manual's, not the release's.

## The one decision

TS-2 can warn or block. **Warn** is recommended: only three CRs carry the line, the rule is nine days old, and a block would stop a
release for a line, not for a wrong page. The Navigator chooses, and can raise it to a block when the habit holds.

## Non-Goals

No page is changed. No automatic regeneration of pages. No translation work (DS-007). No new acceptance question.

## Gate

Each script has its red test seen failing; the checks run on `main` as it stands and report nothing false (a page whose `covers:`
is correct and unchanged is not reported); `release_deploy prepare` lists the CRs of a past release without breaking; suites green
on the merged result; the Navigator has read the release-guide step.

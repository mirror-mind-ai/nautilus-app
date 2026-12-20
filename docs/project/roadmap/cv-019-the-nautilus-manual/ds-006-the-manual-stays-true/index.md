[< CV-019](../index.md)

# CV-019.DS-006 - The Manual Stays True

**Status:** ✅ Done, 2026-12-20, merged into `main` with `--no-ff` as `e4cba126`. TS-2 warns and blocks nothing, as the Navigator decided. Close run of the thirty-one with the judge on `claude-haiku-5-5`: 14 pass, 17 review, 0 fail; Q31 passes; no covered question searched the person's data; the two "invented" flags are Q8 (the answer overstates a sentence) and Q17 (the judge calls supported claims invented), neither a page's claim. Suites on the merged result in a clean environment: frontend 4,357 passed (the two stray `.tmp` render tests of the shared checkout, ignored by Git, fail), Rust 719 passed. No push, release or publication.

## Outcome

A change to what a person sees or does cannot reach a release without someone having looked at the manual page it changes, and
the manual's own checks run where the release is prepared. The rule exists since DS-001 (`AGENTS.md`, the Manual line of a CR, the
`covers:` header); this story gives it teeth, without ever claiming to prove that a sentence is true.

## Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-006.TS-1 | `covers:` Against the Diff | Technical Story | A script lists the pages whose `covers:` files a branch changed while the page did not, and the CR it belongs to says no `none`; it warns, it does not fail |
| CV-019.DS-006.TS-2 | The Manual Line at Release | Technical Story | `release_deploy prepare` lists each CR named in the release notes that has no Manual line, from the rule's date on |
| CV-019.DS-006.TS-3 | The Checkable Facts | Technical Story | One test reads the facts the manual states and a script can check (hosts, minimum versions, file names, alphas) against the configurations and the release notes, across every shipped page |
| CV-019.DS-006.TS-4 | The Questions at a Release | Technical Story | The release guide gains the step: run the thirty-one with the judge on the dev build, and a failure is the manual's; run by hand, once per release |

## TS-1, 2026-12-20

`scripts/manual_covers_check.mjs` (`npm run manual:covers`) lists the pages whose `covers:` a branch touched while no page that covers
it changed. It reads the branch against `origin/main`, or `--changed a,b`; it warns and always exits 0. Eight tests, the red ones
seen first (the module did not exist). Two of the eight are the repository's: a change to `package-lock.json` names no page, one to
`src/domain/sendAdmissionGate.ts` names the troubleshooting page.

Tried on two real releases, to see false alarms: alpha.41 to alpha.42 (86 paths) names two pages, both because of `src-tauri/src/main.rs`,
which two pages cover and which almost every Rust change touches; alpha.42 to alpha.43 (38 paths) names none. So `main.rs` is the
noisy cover: the check says "look" for any change to it. Narrowing that cover is a decision for a page's author, not for the check.

## TS-2, 2026-12-20

`scripts/manual_line_check.mjs` reads the CR numbers a release note names and, from CR396 on, lists each that has no `**Manual:**` line,
says `none:` with no reason, or has no file. `release_deploy prepare` puts the list in the confirmation payload and its text
("Manual line (a warning, this blocks nothing)"), and says nothing when there is nothing to list. Tests first, red because the module did
not exist: eleven in `manualLineCheck.test.mjs`, and `releaseDeploy.test.mjs` still passes (34 together).

**CR396 is the floor** because it is the first CR that carries the line; CR393 to CR395 were opened the day the rule was decided and
carry none, so asking them would be a false alarm. The floor is a constant, raised or lowered in one place.

On the notes of alpha.43 (CR344 to CR377, all before the floor) it lists nothing. It has not run on a release that names a CR from
CR396 on, so its first real use is the next release's `prepare`; `prepare` itself was not run, since it builds and tests for minutes.

## TS-3, 2026-12-20

`src/tests/manualFacts.test.mjs`, with its readers in `scripts/manual_facts.mjs`, reads every shipped page (guide, reference,
troubleshooting; a new page needs no new test) and checks: every URL host is the update host of the updater configuration or one of three
outside hosts; the update host written bare (as `updates.mirrormind.sh` in prose) is the same host; every `ai.mirrormind.*` identifier is
one a tauri configuration holds; every repository path in backticks exists; and eleven stated numbers (the 256 MiB bound, the image and text
preview bounds, the Journey image limits, the pasted-image limit, the download sizes, glibc and WebKitGTK) each agree with the constant or
string that holds them. A new "N MiB" or "N MB" in a page fails until it is added to that table, so a number cannot be written that no
script reads.

Seen working, not only passing: the readers were red before `manual_facts.mjs` existed; then, on a temporary edit of a page, "at most 7 MiB"
failed two tests and `updates.mirrormind.ai` failed the host test, and the edit was reverted. **The first version missed the host edit:** the
bare host in prose is not a URL, and the privacy page's wrong host (`updates.mirrormind.ai`) was exactly that form; a test for it was added
and seen failing.

Limits: it checks that a number and a host agree with their source, not that the sentence around them is true; it does not read Windows paths
(none are in the manual) nor the versions in the guide's install steps.

## TS-4, 2026-12-20

`docs/release/versioned-macos-release.md` gains "The manual, before a release", before "Build and verify": by hand, once per release,
`npm run manual:covers`, then the runner and the judge on the dev build, a failure being the manual's, Q31 the control, a review that names
an invented fact read and the others left as the judge's habit; and what `prepare` lists on its own. `manualReleaseStep.test.mjs` (four
tests, red before the section existed) checks that the commands and scripts it names exist.

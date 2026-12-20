[< CV-019](../index.md)

# CV-019.DS-006 - The Manual Stays True

**Status:** 🟡 Planned, 2026-12-20. The [plan](plan.md) waits for one decision of the Navigator. No branch yet.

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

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

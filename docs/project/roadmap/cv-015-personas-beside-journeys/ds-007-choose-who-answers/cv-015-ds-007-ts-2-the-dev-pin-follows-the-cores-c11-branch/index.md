[< Parent](../index.md)

# CV-015.DS-007.TS-2 - The Dev Pin Follows the Core's C11 Branch

**Status:** 🟠 Implemented on the branch on 2026-12-24 (`cv-015-ds-007-choose-who-answers`, pin on the Core's `12d18417`, branch `rs016-named-persona`)
**Type:** Technical Story

---

## Technical Story

In order that the app's stories run against the Core that takes a named persona,
As the Driver,
I want the worktree's dev pin to embed TS-1's commit, C10 included,
So that every suite and the real-host tests pass on it.

## Outcome

`vendor/mirror-host/pin.json` names TS-1's commit as a dev pin, as DS-005's TS-2 did for C10; the embedded runtime
is rebuilt; the app's suites, cargo's and the real-host tests pass, a persona's turn and a Journey's included.

## Acceptance Behavior

```text
Given the dev pin on TS-1's commit
When the suites and the real-host tests run in a clean environment
Then they pass, and a real call with namedPersona returns the named persona
```

## Scope

- The pin and the rebuilt runtime.

## Out Of Scope

- The Core release and the official pin, which are their own act.

## Validation

The suites, and one real call recorded in the plan.

## What TS-2 Did

- **The pin.** `mirror-host/pin.json` names the Core commit `12d18417` (RS016/CR244, C10 underneath) as a branch pin; the tarball
  is `npm pack` of that commit's tree, named by the commit (the same packing of `34716907` reproduced its recorded hash bit for
  bit first); the runtime was materialized again with `--replace`. The release path still refuses a branch pin.
- **The real call.** `real_host_a_named_persona_answers_a_journeys_turn` calls the real Core: a persona the home has reaches the
  no-key boundary beside the Journey; `ghost` is refused as `unknown_persona` (on the C10 Core it reached `no_key`, the test's
  red); `namedPersona` beside `personaId` is `invalid_request`; without the field the turn is as it was.
- **Suites.** vitest 548 files, 4760 passed (11 skipped), run with `--maxWorkers=3` because the machine's load average was above
  270 and the default run timed out different 5-second process tests each time (they pass alone); `tsc` clean; cargo 803 passed
  (27 ignored); the 19 real-host tests pass on the new runtime.
- **A reading of the Core's report.** The Core does not record the origin `named` anywhere; the ledger shows only the absence of a
  `persona_routing` row. The app asks for nothing more.

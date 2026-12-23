[< Parent](../index.md)

# CV-015.DS-007.TS-2 - The Dev Pin Follows the Core's C11 Branch

**Status:** 🟡 Planned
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

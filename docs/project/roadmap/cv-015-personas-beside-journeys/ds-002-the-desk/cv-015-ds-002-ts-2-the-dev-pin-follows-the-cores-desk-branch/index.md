[< Parent](../index.md)

# CV-015.DS-002.TS-2 - The Dev Pin Follows the Core's Desk Branch

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order to build the desk against the Core that keeps it,
As the app's embedded Core pin,
I want the worktree to embed TS-1's branch commit through the dev pin DS-001.TS-7 made,
So that the app's suites and real-host tests run on C1 to C6 before any release.

## Outcome

`mirror-host/pin.json` names the Core branch and commit, the tarball is named by the commit, the
release path still refuses the pin, and the dev runtime is materialized from it.

## Acceptance Behavior

```text
Given TS-1's commit on its branch
When the pin is moved to it with scripts/mirror_host_pin.mjs
Then every suite and DS-001's thirteen real-host tests pass on it unchanged
And the release path refuses the dev pin as before
```

## Scope

- The repin, the two branch-aware released-shape tests, the runtime materialization.

## Out Of Scope

- The official pin, which waits on the one Core release after C10.

## Validation

The suites in a clean environment and the real-host tests with `MIRROR_HOST_RUNTIME` on the dev
runtime.

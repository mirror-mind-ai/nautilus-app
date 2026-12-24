[< Parent](../index.md)

# CV-015.DS-003.TS-2 - The Dev Pin Follows the Core's Territory Branch

**Status:** ✅ Done on 2026-12-22, validated by the Navigator with one reservation (see the DS), merged into `main` as `fa0a3f19` and the Core's RS014 into its `main` as `61d44307`, not released
**Type:** Technical Story

---

## Technical Story

In order that the app is built and validated against the Core that gives a persona the territory,
As the app's build,
I want the worktree to embed TS-1's branch commit through the dev pin,
So that every suite and the dev app run on it before the Core is released.

## Outcome

`scripts/mirror_host_pin.mjs` records the branch and commit of TS-1 (the dev pin shape DS-001 made:
`branch`, a tarball named by commit, refused on the release path); the runtime is rematerialized and
every suite and real-host test passes on it unchanged.

## Acceptance Behavior

```text
Given TS-1's commit on its branch
When the pin is set and the runtime materialized
Then the pin names that branch and commit, the release path refuses it,
  and DS-001's and DS-002's real-host tests pass on it
```

## Scope

- The pin, the tarball, the runtime and the suites on it.

## Out Of Scope

- The official pin, which waits for the Core's release after C10.

## Validation

The pin tests, every suite, and the real-host tests on the dev pin's runtime.

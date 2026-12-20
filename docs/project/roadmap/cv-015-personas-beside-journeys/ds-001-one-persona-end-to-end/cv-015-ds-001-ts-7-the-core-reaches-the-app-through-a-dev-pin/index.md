[< Parent](../index.md)

# CV-015.DS-001.TS-7 - The Core Reaches the App Through a Dev Pin

**Status:** 🟡 Planned
**Type:** Technical Story (Part 2)

---

## Technical Story

In order that the app be built against Core changes that are not released yet,
As the app's embedded host (`mirror-host/`, `vendor/mirror-host/`),
I want the `cv-015` worktree to embed a tarball packed from the Core branch's commit, recorded like the
official pin,
So that persona work can be built and validated in the dev app, and nothing unreleased reaches `main`.

## Outcome

In the worktree `cv-015-personas-beside-journeys`, `mirror-host/pin.json` names a tarball packed from
TS-6's commit, placed under `vendor/mirror-host/` by `scripts/mirror_host_pin.mjs`, beside the
official `mirror-mind-0.45.0-next.1.tgz`. The pin records the Core commit it came from and is visibly a
development pin. Before the swap (TS-8), the app's full suites and Part 1's end-to-end tests pass on
it, which shows TS-6 changed no
Journey behavior the app relies on.

## Acceptance Behavior

```text
Given the worktree on the dev pin
When the app's suites and build run in a clean environment
Then they pass with the same counts as on the official pin

Given the dev pin
When the worktree's state is prepared to reach main
Then a check refuses it until the pin names a released Core
```

## Scope

- Packing, pinning and the check that a dev pin cannot reach `main` (an existing pin check is extended
  if one serves; otherwise a small guard in the pin script or the suites).
- A note in the story's evidence of how the tarball was made, so it can be made again.

## Out Of Scope

- Publishing the Core to npm, or moving the `next` tag.
- Changing the official pin on `main`.

## Validation

The suites on the dev pin, and the refusal of the check, run once on purpose.

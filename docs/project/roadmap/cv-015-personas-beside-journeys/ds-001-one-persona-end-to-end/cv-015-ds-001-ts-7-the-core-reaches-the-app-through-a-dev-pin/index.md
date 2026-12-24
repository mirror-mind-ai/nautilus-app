[< Parent](../index.md)

# CV-015.DS-001.TS-7 - The Core Reaches the App Through a Dev Pin

**Status:** ✅ Done. Built on the branch `cv-015-ds-001-one-persona-end-to-end` (`e38ea9c7`) on 2026-12-21 and merged into `main` with DS-002 as `81f4d57c` on 2026-12-22, so the dev pin on a Core branch did reach `main` (an earlier version of this line said it never would); the release path refuses a branch pin until the Core is released and pinned (later DS pins moved it along: `34716907`, then `12d18417`).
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

## Evidence (2026-12-21)

- **The pin.** `mirror-host/pin.json` now names the branch: `core.branch = rs012-persona-conversations`,
  `core.commit = 5fc756ac`, and the tarball `vendor/mirror-host/mirror-mind-0.45.0-next.1-5fc756ac.tgz`,
  with its SHA-256. `release` and `integrity` are dropped, exactly the shape RS028 and CR204 established
  for a branch pin; `desktopApiVersion` stays 1 and `version` stays `0.45.0-next.1`. `mirror_host_pin.mjs
  verify` reads READY, and `materialize --replace` laid the runtime out from the branch commit.
- **How the tarball was made, to be made again.** `npm pack` of the `mirror-core` worktree
  `rs012-persona-conversations` at `5fc756ac` (a clean worktree; `lib/desktop.js` and `ts/src` are
  committed, so no build step), then renamed to carry the commit. The manifest's version is
  `0.45.0-next.1`, and the listing holds `package/lib/desktop.js` and `package/ts/src/db/migrateHome.ts`.
- **Two tests were released-shaped, not branch-aware**, and failed on the dev pin for the wrong reason.
  `cr222cr223PersonaLifecycle.test.tsx` and `cv010HostPin.test.mjs` now read the pin's `release`: a
  branch pin must still embed a Core at least as new as CR207, name its tarball by commit, and never leak
  its commit into DS-005, which records the released Core.
- **The fence.** `requireReleasedCore` refuses this pin: "from branch rs012-persona-conversations
  (5fc756ac), which is not released." The release preparation runs it, so the dev pin cannot reach `main`.
- **The suites on the dev pin**, clean environment, throwaway `HOME`: vitest 508 files, 4478 passed,
  11 skipped; `tsc` clean; `vite build` green; cargo 751 passed, 15 ignored (and 758 passed, 17 ignored
  with `--features persona-skeleton`); the nine real-host tests pass against the materialized branch
  runtime, including `real_host_holds_a_persona_conversation_under_its_fixture_journey`, so TS-6 changed
  no Journey behavior the app relies on.

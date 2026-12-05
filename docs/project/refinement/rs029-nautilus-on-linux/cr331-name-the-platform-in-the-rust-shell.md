[< RS029](index.md)

# CR331: Name the Platform in the Rust Shell

**Status:** in_progress 2026-12-05; built and tested on the Mac, the proof on the bench is still to run
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.TS-4.

## Friction

The story and its reasons are in [CV-016.DS-002.TS-4](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-ts-4-the-shell-names-the-platform/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch, commit `6587ecbc` (`src-tauri/src/platform.rs`):

- Test first: `the_runtime_platform_names_each_machine_the_pin_names`. Before the change it did not compile (`runtime_platform_for` did not exist). It names the four pinned machines from an operating system and an architecture, refuses Linux ARM64 and an unknown system, and reads `mirror-host/pin.json` to check that every name the shell gives is one the pin has a Node for.
- Change: `runtime_platform(arch)` calls `runtime_platform_for(os, arch)`, which takes the operating system as an argument, so each case runs on the Mac. `("linux", "x86_64")` is `linux-x64`.
- Green on the Mac, in a clean environment: the new test, the 22 tests of `mirror_host_bridge` and the 7 of `platform`. The bridge tests that panic on Linux (`this_platform` unwrapped `None`) resolve through this same function; that is only seen on the bench.
- The worktree needs an empty `dist/index.html` for `cargo test` to compile (`generate_context!` demands the frontend folder); it is git-ignored and was made by hand.

## Not Done

- `cargo test` on the bench: the four bridge tests should pass, leaving the `/Volumes` test of the deletion guard as the one failure (DS-003).
- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

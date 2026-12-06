[< RS029](index.md)

# CR331: Name the Platform in the Rust Shell

**Status:** done 2026-12-05, validated by the Navigator after the bench ran `cargo test` (676 passed, 1 failed, the failure DS-003's). The code is on the branch `cv-016-nautilus-on-linux` and was merged into `main` by `87ac008b` on 2026-12-06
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

## On the bench, 2026-12-05

The Navigator applied the three patches of TS-3 and TS-4 in the VM clone (`git am --3way`; on the VM the commits are `af2df175`, `6ef5e867` and `599e3f35`) and ran `cargo test` in `src-tauri`:

**676 passed; 1 failed; 14 ignored**, in 36 s. The one failure is `journey_deletion::tests::a_project_folder_may_be_emptied_only_when_it_holds_nothing_it_must_not`, at `journey_deletion.rs:346`, the `/Volumes` assertion already recorded in DS-001 (it assumes a macOS path; DS-003 owns it). Before this change the bench gave 671 passed and 5 failed.

**P5 is confirmed.** The four `mirror_host_bridge` tests that panicked on `None` now pass, and the one test added here passes too.

## Not Done

- Merged into `main` by `87ac008b` (2026-12-06), not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

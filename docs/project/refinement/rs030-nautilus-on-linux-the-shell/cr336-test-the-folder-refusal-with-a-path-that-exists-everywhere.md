[< RS030](index.md)

# CR336: Test the Folder Refusal with a Path That Exists Everywhere

**Status:** in_progress 2026-12-06; built and green on the Mac, the bench's `cargo test` is the proof and waits for the Navigator
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-003.TS-2.

## Friction

The story and its reasons are in [CV-016.DS-003.TS-2](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-ts-2-the-folder-refusal-is-tested-with-a-path-that-exists-everywhere/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch `cv-016-nautilus-on-linux`, commit `3d0aa877` (`src-tauri/src/journey_deletion.rs`):

- The assertion that used `/Volumes` now asks `/usr` and, where the folder exists, `/Volumes`, and says which one failed. `project_folder_refusal` is not touched: `normal_components(folder) < 3` is the same rule on both systems.
- Green on the Mac, in a clean environment: the 10 `journey_deletion` tests.
- **The red cannot be shown on the Mac**, where `/Volumes` exists. It was observed on the bench in DS-002 (`journey_deletion.rs:346`, "does not exist"), and the bench's `cargo test` after this patch is the proof: the 1 failure goes away.
- **On the bench**, `cargo test` was reported as "676 passados", with no failure count. Before the change the bench had 676 passed and 1 failed (677 tests), so a pass should read 677 passed, 0 failed. The reading is not confirmed until the full `test result` line is seen.
- The patch of this CR and CR335 together is `~/.cache/cv016-patches/ds003-ts1-ts2.b64` (two commits, checked to apply on the state the VM has).

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

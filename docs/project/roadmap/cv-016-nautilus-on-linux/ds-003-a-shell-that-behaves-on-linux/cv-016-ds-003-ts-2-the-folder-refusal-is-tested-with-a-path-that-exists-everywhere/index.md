[< Parent](../index.md)

# CV-016.DS-003.TS-2 - The Folder Refusal Is Tested with a Path That Exists Everywhere

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06. Opened by [CR336](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr336-test-the-folder-refusal-with-a-path-that-exists-everywhere.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that the Rust suite passes on the bench,
As the engineering team,
I want the test of the project-folder refusal to use a folder that exists on macOS and on Linux,
So that a failure of the suite means a defect of the app and not of the fixture.

## Outcome

`journey_deletion::tests::a_project_folder_may_be_emptied_only_when_it_holds_nothing_it_must_not` passes on Linux and on the Mac, and `project_folder_refusal` is not changed.

## Acceptance Behavior

```text
Given `project_folder_refusal` and a folder of fewer than three components that exists
When it is asked about it
Then it answers "a volume or system folder", on macOS and on Linux
```

## Tests First

- The assertion at `journey_deletion.rs:346` uses `/Volumes`, which does not exist on Linux, so the answer there is "does not exist". The test changes to `/usr` (two components and a folder on both systems), and the macOS `/Volumes` case stays only where it exists. It first has to fail on the bench for the right reason: `/Volumes` is absent, so the assertion fails there before the change.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Only the fixture is wrong: the rule (`normal_components(&folder) < 3`) is the same on both systems.

## Out Of Scope

- Any change to `project_folder_refusal`.

## Validation

The Mac's `cargo test` of `journey_deletion` passes; the Navigator runs `cargo test` on the bench and pastes the end of the output: the 1 failure of DS-002 is gone.

## Record

2026-12-06, by [CR336](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr336-test-the-folder-refusal-with-a-path-that-exists-everywhere.md), commit `3d0aa877`. The assertion asks `/usr` and, where the folder exists, `/Volumes`; `project_folder_refusal` did not change. Green on the Mac (the 10 `journey_deletion` tests). The red of this story was observed on the bench in DS-002 (`journey_deletion.rs:346`); it cannot be shown on the Mac, where `/Volumes` exists. On the bench the Navigator's full `cargo test` reads `test result: ok. 677 passed; 0 failed; 14 ignored; 0 measured; 0 filtered out; finished in 34.71s`: the one failure of DS-002 is gone (676 passed and 1 failed before).

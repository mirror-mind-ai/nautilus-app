[< Parent](../index.md)

# CV-016.DS-004.US-2 - Know What the AppImage Needs from the Machine

**Status:** 🟡 Planned. Opened by [CR350](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr350-know-what-the-appimage-needs-from-the-machine.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to see the AppImage start on a stock Mint with and without FUSE,
So that the release notes name the one thing a person has to do, if anything.

## Outcome

On a stock Mint the AppImage's first start is observed without `libfuse2`, with it, and with `--appimage-extract-and-run`; the exact message and the one documented command are written; the start time of each mode is measured; and whether the updater's `APPIMAGE` variable is set in the no-FUSE mode is recorded.

## Acceptance Behavior

```text
Given the AppImage of US-1 on a machine with and without `libfuse2`
When it is started in each mode
Then the result of each start is written down with its message and its time,
  and the one command a person needs is the one that was proven
```

## Tests First

- There is no automated test: it is the Navigator's observation, with commands that print the package state and the environment.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Stock Mint 22 may lack `libfuse2` and refuse to start with a message about `libfuse.so.2`; installing `libfuse2t64` fixes it.
- `--appimage-extract-and-run` starts without FUSE and slower.
- Whether `APPIMAGE` is set in that mode is not known.

## Out Of Scope

- Choosing the route among the three of the plan: it follows the measure and is the Navigator's decision.
- Distros other than the bench's.

## Validation

The Navigator's observation, step by step.

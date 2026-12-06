[< Parent](../index.md)

# CV-016.DS-004.US-1 - Build the AppImage and Run It on the Bench

**Status:** 🟡 Planned. Opened by [CR349](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr349-build-the-appimage-and-run-it-on-the-bench.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to build the AppImage on the Mint VM and run it from a folder of its own,
So that I see what a person would download and open.

## Outcome

On the bench the AppImage is built, its size and the build's time and disk use are measured, and it starts from a folder outside the repository, makes a Mirror, installs Pi, connects a provider and answers a turn. A second run, with a different mount, finds the same Mirror.

## Acceptance Behavior

```text
Given TS-1 and TS-2 on the bench and free disk for a release build
When the Navigator builds and runs the AppImage
Then the app opens on the first-run screen, makes a Mirror, answers a turn,
  and a second run finds the same Mirror and conversation
```

## Tests First

- There is no automated test: the story is the build and the run, and what they reach is the evidence of TS-1 and TS-2.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The build needs several GB beyond the clone and the development `target` folder.
- The bundler's tooling is downloaded at build time.
- The runtime is found at `$APPDIR/usr/lib/Nautilus for Mirror/mirror-host` if TS-1 is right.
- A second run mounts at another path and the Mirror is the same, because the runtime's path is never remembered.
- What may fail: FUSE (US-2 owns it), an AppImage start with no icon or menu entry (expected, desktop integration is not part of this story).

## Out Of Scope

- What the machine needs to run an AppImage (US-2) and the self update (DS-005).

## Validation

The Navigator's observation, step by step, with the size and the times he reads.

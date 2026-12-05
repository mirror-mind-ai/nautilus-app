[< RS029](index.md)

# CR329: Materialize and Stage a Linux Runtime

**Status:** in_progress 2026-12-05; the test is written and passes on the Mac, the proof on the bench is still to run
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.TS-2.

## Friction

The story and its reasons are in [CV-016.DS-002.TS-2](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-ts-2-materialize-and-stage-work-on-the-bench/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch, commit `5fac7abb`: a test written first, "lays out, checks and stages a Linux runtime, and refuses a Linux archive that is not the pinned one" (`src/tests/cv010HostPin.test.mjs`). It **passed at once** (18 passed in `cv010HostPin`, in a clean environment): `materializeHost`, `checkRuntime` and `stageBundle` were already POSIX-generic, as the plan predicted. No script changed. The test is a guard, not a fix.

## Not Done

- `materialize`, `check` and `stage` have not run on Linux: the extraction of the real archive by GNU `tar` is what only the bench shows.
- Not validated by the Navigator.

## Falsifier

The story's acceptance behavior, observed as written there.

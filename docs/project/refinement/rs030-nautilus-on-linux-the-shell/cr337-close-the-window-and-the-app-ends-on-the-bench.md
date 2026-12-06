[< RS030](index.md)

# CR337: Close the Window and the App Ends on the Bench

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR337: feche-a como done"). No code changed; the code it exercises is on the branch `cv-016-nautilus-on-linux`, merged into `main` by `7e54b171` (2026-12-06), not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-003.US-1.

## Friction

The story and its reasons are in [CV-016.DS-003.US-1](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-1-close-the-window-and-the-app-ends/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What the run showed

See the record in [CV-016.DS-003.US-1](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-1-close-the-window-and-the-app-ends/index.md): closing with no turn ended the process; with a turn running the dialog appeared, Cancel kept the work and Quit anyway ended it, with no Pi child left, all on the Navigator's word. No code changed in this CR.

## Not Done

- Merged into `main` by `7e54b171` (2026-12-06), not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

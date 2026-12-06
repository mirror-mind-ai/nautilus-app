[< RS030](index.md)

# CR338: Links and Files Open from the App on Linux

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR338: feche-a como done") after every step ran on the bench; L3's gap went to CR344 in RS016, captured. No code changed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-003.US-2.

## Friction

The story and its reasons are in [CV-016.DS-003.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-2-links-and-files-open-from-the-app/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

Nothing yet. The expectations L1 to L9 are in [CV-016.DS-003.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-2-links-and-files-open-from-the-app/index.md). No code is expected to change unless the run finds a failure a test can pin.

## What the first run showed

See the record in [CV-016.DS-003.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-2-links-and-files-open-from-the-app/index.md). Links (the bold one included), the documentation browser's open file, containing folder and open folder, and the folder chooser all worked on the Navigator's word. A bare path with a space in it was not clickable: the chat's detection stops at the first space, the same on every system, so it is a candidate small CR and not part of this one. No code changed here.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

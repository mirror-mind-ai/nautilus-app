[< RS031](index.md)

# CR350: Know What the AppImage Needs from the Machine

**Status:** in_progress 2026-12-06; F1 to F8 run: the AppImage started without `libfuse2t64`, so the plan's FUSE 2 premise is refuted on this machine; F1 to F10 and F12 run: the AppImage needs a setuid `fusermount`, not `libfuse2`, and refuses explicitly without it; F11 (GStreamer) and the Navigator's choice of the route are left
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-004: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-004.US-2.

## Friction

The story and its reasons are in [CV-016.DS-004.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-us-2-know-what-the-appimage-needs-from-the-machine/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

Nothing yet. The expectations F1 to F8 are in [CV-016.DS-004.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-us-2-know-what-the-appimage-needs-from-the-machine/index.md). No code is expected to change: the story measures.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

[< RS030](index.md)

# CR339: Attach an Image and a File on Linux

**Status:** in_progress 2026-12-06; A1, A2, A4, A5 confirmed; A6 and A7 measured and decided (the paste stays as it is); A3 refuted, cause found: the Linux webview gives the page no clipboard image (LibreOffice pastes the same image), so a pasted image attaches nothing; what to do about it is the Navigator's decision
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-003.US-3.

## Friction

The story and its reasons are in [CV-016.DS-003.US-3](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-3-attach-an-image-and-a-file/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

Nothing yet. The expectations A1 to A7 are in [CV-016.DS-003.US-3](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-3-attach-an-image-and-a-file/index.md). No code is built in this CR: A6 and A7 measure what a paste of a copied file does, and what to do about it is decided after.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

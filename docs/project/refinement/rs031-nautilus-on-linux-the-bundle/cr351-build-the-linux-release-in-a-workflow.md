[< RS031](index.md)

# CR351: Build the Linux Release in a Workflow

**Status:** in_progress 2026-12-06; test and workflow built on the branch (`5c8707f3`, `d1af9ebd`), the steps run by hand on the bench; waiting for the Navigator's validation
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-004: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-004.TS-3.

## Friction

The story and its reasons are in [CV-016.DS-004.TS-3](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-ts-3-a-workflow-builds-the-linux-release-on-a-runner/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

The workflow `linux-release.yml`, the smoke script `linux_appimage_smoke.sh`, the descriptor command `linux_release.mjs describe`, and their two test files, test first. The carry clone test is skipped off macOS, which the Linux suite step needs. Details and what is not yet shown are in the story.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

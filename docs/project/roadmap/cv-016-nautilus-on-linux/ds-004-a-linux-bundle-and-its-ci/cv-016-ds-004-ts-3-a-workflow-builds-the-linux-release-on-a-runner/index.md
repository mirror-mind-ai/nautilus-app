[< Parent](../index.md)

# CV-016.DS-004.TS-3 - A Workflow Builds the Linux Release on a Runner

**Status:** 🟡 Planned. Opened by [CR351](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr351-build-the-linux-release-in-a-workflow.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that a Linux artifact comes from a tag the way the Windows installer does,
As the engineering team,
I want a workflow that builds and checks the AppImage on a runner,
So that the publisher's machine can sign and publish what CI built.

## Outcome

`linux-release.yml` on `ubuntu-22.04` runs the suites, lays out the `linux-x64` runtime, builds the user channel's AppImage without the updater signature, starts it headless under a virtual display, and uploads it with a descriptor that binds it to the tag, as the Windows workflow does. A test pins the workflow's shape.

## Acceptance Behavior

```text
Given a tag
When the workflow runs
Then the suites pass, the AppImage is built, started under a virtual display and checked,
  and the artifact and its descriptor are kept, with the updater key nowhere in the job
```

## Tests First

- A workflow-shape test as the Windows and macOS ones: the runner, the pinned actions, the read-only token, the tag check, no secret, the steps in order.
- Every step of the workflow was run by hand on the bench first (P6 of the plan).

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The runner is Ubuntu 22.04 (the glibc floor), and the Tauri build dependencies are installed there.
- Starting the app headless needs a virtual display and may need FUSE or the extract-and-run mode.

## Out Of Scope

- Signing, the manifest and publication: DS-005.
- Running the workflow on GitHub: a tag push is a release act, and it is not part of this story.

## Validation

The workflow's shape test passes on the Mac; its first real run is a separate, authorized act.

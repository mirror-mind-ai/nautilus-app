[< Parent](../index.md)

# CV-016.DS-005.TS-3 - The Linux Floor and the Release Guide

**Status:** 🔵 In progress. Built test first on the branch (`5cddc4a8`) and checked on the Mac; waiting for the Navigator's validation. Opened by [CR356](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr356-write-the-linux-release-guide-and-record-the-floor.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that the next person can publish a Linux release without this conversation,
As the engineering team,
I want `docs/release/linux-release.md` and the Linux floor recorded where the macOS floor is,
So that the route, the FUSE requirement and the floor are written once and tested.

## Outcome

`docs/release/linux-release.md` as `windows-release.md` is for Windows (what is published, installing, the key staying on the publisher's machine, the route, what an update looks like, before a release, what is not covered), with the requirement measured in CR350 (a setuid `fusermount`, the `fuse3` package) and the alternative `--appimage-extract-and-run`; and the floor the AppImage keeps (the glibc of the Ubuntu 22.04 build, WebKitGTK 4.1) recorded beside `minimumMacOS`, with a test that the build base named in the workflow and the recorded floor agree.

## Acceptance Behavior

```text
Given the guide and the recorded floor
When the workflow's runner or the floor changes alone
Then a test fails, and the guide's commands are the ones the route runs
```

## Tests First

- A test that reads the workflow's runner and the recorded floor and checks that they agree.
- A test that the guide names every command of the route and the file names the route produces, as the Windows documentation test does, where one exists.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- `runtime-compatibility.json` is read by the macOS floor checks only; what reads it must be looked at before a field is added, so that no check starts to fail on Linux.

- **Measured in US-2 (2026-12-07):** the alternative for a machine without the mount helper is the **variable** `APPIMAGE_EXTRACT_AND_RUN=1`, not the flag: the restart after an update inherits the variable and works, and does not inherit the flag and is refused. The guide and the release notes say so.

## Out Of Scope

- The site's pages: another Journey; this delivery hands over the text.

## Validation

The tests pass, and the guide can be followed from a tag to the verified publication.

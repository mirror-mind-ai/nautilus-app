[< RS032](index.md)

# CR356: Write the Linux Release Guide and Record the Floor

**Status:** done 2026-12-07; validated by the Navigator ("Valido a CR356: feche-a e a TS-3"); the guide and the floor are on the branch `cv-016-nautilus-on-linux` (`5cddc4a8`), not merged into `main`, not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-005: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-005.TS-3.

## Friction

The story and its reasons are in [CV-016.DS-005.TS-3](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/cv-016-ds-005-ts-3-the-linux-floor-and-the-release-guide/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

`docs/release/linux-release.md`, as `windows-release.md` is for Windows: what is published, what the AppImage needs from the machine (built on `ubuntu-22.04`, glibc 2.35, WebKitGTK 4.1, a setuid `fusermount` from `fuse3`), the variable `APPIMAGE_EXTRACT_AND_RUN=1` and why it and not the flag, installing, the key staying on the publisher's machine, the route's commands, what an update looks like and what was measured of its refusals, who is offered it, the layers before a release and what is not covered. The floor is `config/linux-compatibility.json`, **beside** `config/runtime-compatibility.json` and not in it: reading what consumes that file found `scripts/private_alpha_preflight.mjs` reading it for macOS and `cv010PythonBindingRemoved.test.mjs` pinning its content exactly, so a Linux field there would have broken a test that exists to say nothing else reads it. 12 new tests in `src/tests/linuxFloorAndGuide.test.mjs`, seen failing first, keep the floor equal to the workflow (runner and WebKitGTK package), leave the macOS floor exactly as it was, check that no macOS script reads the Linux one, and check the guide against the code: the commands the script accepts, the names `linuxAppImageName` and the others produce, the paths, the floor's values and the variable against the flag. The README has a Linux section linking the guide. Checked on the Mac with the neighbours that read the README, the floor or `docs/release` (176 passed, 8 skipped) and `tsc` with no error.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

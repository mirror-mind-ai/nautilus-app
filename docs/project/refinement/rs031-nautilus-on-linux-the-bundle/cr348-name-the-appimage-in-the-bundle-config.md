[< RS031](index.md)

# CR348: Name the AppImage in the Bundle Config

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR348 e a CR349: feche-as como done"). The VM ran its tests (3 passed) and built the AppImage with it. On the branch `cv-016-nautilus-on-linux` (`27573e3c`), not merged into `main`, not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-004: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-004.TS-2.

## Friction

The story and its reasons are in [CV-016.DS-004.TS-2](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-ts-2-the-bundle-config-names-the-appimage/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch `cv-016-nautilus-on-linux`, commit `27573e3c`:

- Test first, `src/tests/linuxAppImageOnly.test.ts`: the Linux config's targets are exactly the AppImage (as `windowsNsisOnly.test.ts` pins NSIS), `hostPlatform` names each machine the pin names (`linux-x64`, `win-x64`, `darwin-arm64`, `darwin-x64`), and `bundleConfig("linux-x64")` carries `.mirror-host/bundle/linux-x64/` into the bundle as `mirror-host/`. The first run failed on the missing config; with the config, two tests failed because `hostPlatform` ignored its arguments.
- Change: `src-tauri/tauri.linux.conf.json` with `"targets": ["appimage"]`, and `hostPlatform(platform = process.platform, arch = process.arch)` in `scripts/mirror_host_pin.mjs`.
- Green on the Mac, in a clean environment: the new file with the Windows config test, the pin suite, the Windows release and macOS arm64 build suites (53 passed, 8 skipped).
- The patch with this CR and CR347 for the VM is `~/.cache/cv016-patches/ds004-ts1-ts2.b64` (239 lines, two commits, checked to apply on the state the VM has: DS-002 and DS-003 already applied).

That the build on Linux makes the AppImage is [US-1](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-us-1-build-the-appimage-and-run-it-on-the-bench/index.md)'s, on the bench.

## Not Done

- Not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

[< RS032](index.md)

# CR352: Build the Pure Parts of the Linux Route

**Status:** done 2026-12-06; validated by the Navigator ("Valido a CR352: feche-a e a TS-1"); built test first on the branch `cv-016-nautilus-on-linux` (`3e59c90e`) and checked on the Mac; not merged into `main`, not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-005: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-005.TS-1.

## Friction

The story and its reasons are in [CV-016.DS-005.TS-1](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/cv-016-ds-005-ts-1-the-pure-parts-of-the-linux-route/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

In `scripts/linux_release.mjs`: `linuxAppImageUrl`, `latestLinuxAppImageUrl`, `latestLinuxDownloadManifestUrl`, `latestLinuxChecksumsUrl`, `linuxChecksums`, `githubAppImageAssetName`, `linuxManifestPaths` (for `linux` and `linux-x86_64`), `linuxManifestFor` and `verifyLinuxAppImageDescriptor`, which names every difference from the tag at once; `linuxDownloadAlias: "nautilus-latest-amd64.AppImage"` in the 0.4 release line. Six new tests in `src/tests/linuxRelease.test.mjs` were seen failing first. Checked on the Mac with the neighbours that read the release line (`windowsRelease`, `macosArm64Publication`, `cv013Ds002NautilusLine`, `cv010LineSeparation`): 112 passed, 8 skipped; `tsc` with no error. The descriptor's platform is also checked (`linux-x86_64`), which the plan did not list.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

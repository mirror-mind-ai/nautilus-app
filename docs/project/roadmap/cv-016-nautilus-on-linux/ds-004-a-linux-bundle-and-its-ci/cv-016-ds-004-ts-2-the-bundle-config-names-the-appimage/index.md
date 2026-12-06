[< Parent](../index.md)

# CV-016.DS-004.TS-2 - The Bundle Config Names the AppImage

**Status:** 🔵 In progress. Built, waiting for the Navigator's validation. Opened by [CR348](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr348-name-the-appimage-in-the-bundle-config.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that the Linux build produces the artifact the updater can replace,
As the engineering team,
I want a Linux bundle config that narrows the targets to the AppImage,
So that a build on Linux makes one artifact, with the runtime inside it.

## Outcome

`tauri.linux.conf.json` narrows the targets to `appimage`, a test pins it beside the Windows one, and the user-channel build with the updater's endpoint produces the updater artifacts (the `.AppImage.tar.gz` and its signature) when the key is present.

## Acceptance Behavior

```text
Given a Linux machine with the runtime laid out
When the user-channel build runs with the bundles argument
Then the bundle is the AppImage, the `linux-x64` runtime is staged and carried as `mirror-host/`,
  and the updater artifacts are made only when the signing key is given
```

## Tests First

- The config file's shape, as `tauri.windows.conf.json` is pinned (`targets` is exactly the AppImage).
- `prepareBundledBuild` on a machine whose platform is `linux-x64` stages that platform's runtime and returns the `--config` argument; the test names the platform, so it runs on the Mac.
- The channel script's build command for the user channel knows the Linux bundle argument.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The staged runtime is the one DS-002.TS-2 proved on the bench.
- Tauri's bundler downloads its AppImage tooling at build time; whether the bench can reach it is US-1's finding.

## Out Of Scope

- Running the build (US-1) and the CI (TS-3).
- Signing: the updater key never enters CI, and signing is DS-005's route.

## Validation

The Mac's tests pass in a clean environment; the build itself is US-1's.

## Record

2026-12-06, by [CR348](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr348-name-the-appimage-in-the-bundle-config.md), commit `27573e3c` on `cv-016-nautilus-on-linux`. `src-tauri/tauri.linux.conf.json` narrows the targets to `["appimage"]` (Tauri merges it into every Linux build, as `tauri.windows.conf.json` on Windows), `hostPlatform` takes the platform and architecture as arguments, and `src/tests/linuxAppImageOnly.test.ts` pins both. Two of its three tests failed first (the platform naming and the bundle's resources, for the right reason: `hostPlatform` ignored its arguments), and the file's first run failed on the missing config. Green on the Mac with the neighbouring suites (53 passed, 8 skipped). What this story leaves unproven is that a build on Linux produces the AppImage: US-1.

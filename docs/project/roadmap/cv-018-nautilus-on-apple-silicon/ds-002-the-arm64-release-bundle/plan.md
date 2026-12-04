[< Story](index.md)

# Delivery Story Plan - CV-018.DS-002

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposal, written 2026-12-04; not approved.

## Delivery Story

The arm64 Release Bundle

## Pull

Pulled on 2026-12-04, right after DS-001 closed. DS-003 publishes what this story produces, and DS-004 installs it.

## Objective

The bytes of an arm64 release exist, correctly built, sealed, named and bound to a tag, before anything is signed with the updater key or published.

## Child Work Packages

- CV-018.DS-002.TS-1
- CV-018.DS-002.TS-2
- CV-018.DS-002.TS-3
- CV-018.DS-002.US-1

## Prepare

**Read from the code on 2026-12-04 (not run).**

- The user channel without the updater signature already exists: `build-user-unsigned` in `scripts/mirror_desktop_channel.mjs`, with the overlay `src-tauri/tauri.user-unsigned.conf.json` (`createUpdaterArtifacts: false`), made for the Windows release. With no updater artifacts, Tauri writes no `.app.tar.gz`; the archive has to be made by us from the sealed app.
- `windows-release.yml` is the model: tag guard (`v<version>` must equal the tree's version), frontend build, tests, a build, a smoke, a descriptor (`windows_release.mjs describe`) and an artifact kept 30 days, read-only token, pinned actions, no secret.
- CR300 gave the arm64 pieces: the runner (`macos-latest`, arm64), `mirror_host_pin.mjs materialize` choosing the arm64 Node, `scripts/verify_macos_bundle.sh` and the ad hoc seal.
- The x64 build is made locally by `scripts/alpha_build.mjs` (`--bundles app,dmg`, DMG named `..._x64.dmg`); it is not touched.

**Risks.**

- **A seal after the DMG is a seal outside it.** If Tauri builds the DMG before the app is sealed, the DMG holds an unsealed app. Hypothesis, not tested: Tauri's `signingIdentity: "-"` seals ad hoc before bundling. TS-1 tests it on the runner, and if it does not hold the DMG is made after the seal by us.
- **Tauri's DMG tool drives Finder through AppleScript**, which can fail on a headless runner. Not known; found on the first run. The fallback is `hdiutil create` from a folder with the app and an `Applications` link, without the styled window.
- **`tar` on macOS adds AppleDouble `._` files** that would ride into the updater archive. The archive is made with `COPYFILE_DISABLE=1` and a test lists its members.
- **The updater archive's top entry must be the app.** The shape Tauri's updater extracts is the `.app` directory at the top of a `.tar.gz`; TS-2 states that shape and the check reads it back.
- **The build runs the same code that DS-004 will install**, so a mistake here is found only on a real Mac. The checks from outside are the ones available now.
- **No key anywhere.** The seal is ad hoc, which needs none. The updater signature is DS-003's, on the publisher's machine.

## Decisions to Confirm Before Implementation

1. **The workflow runs on `v*` tags and by hand**, as the Windows one, and the tag guard applies only to tags. Proposed: yes.
2. **The suites are not repeated in this workflow.** `macos.yml` already runs them on arm64 at every push; the release workflow only builds, checks and packs. (Windows repeats them because its main-branch run can be cancelled; the same can happen here, so the workflow checks that `macos.yml` was green for the tagged revision.) Proposed: yes; the check is a step reading the run through `gh`, read-only.
3. **The file names carry the architecture**: `Nautilus for Mirror_<version>_arm64.app.tar.gz` (DS-001) and `Nautilus for Mirror_<version>_arm64.dmg`. Proposed: yes.
4. **The descriptor is `macos-arm64-release.json`**, in the mold of `windows-release.json`. Proposed: yes.

## Scope

- **TS-1** adds the overlay for the ad hoc seal, a `build-user-arm64` mode in the channel script that composes the four configurations, and the check of the merged result with `--kind arm64`.
- **TS-2** adds `scripts/macos_arm64_release.mjs` with `describe` and `verify`, which read the archive's members and the app's architecture, and write and check the descriptor.
- **TS-3** adds `.github/workflows/macos-arm64-release.yml`.
- **US-1** is the Navigator's check from outside of an artifact from a real run.

Out of scope: the updater signature and publication (DS-003), opening the app (DS-004), the voice component (CR326), notarization.

## Order

TS-1, TS-2, then TS-3 (which uses both), then US-1.

## Done Condition

As in the [story](index.md).

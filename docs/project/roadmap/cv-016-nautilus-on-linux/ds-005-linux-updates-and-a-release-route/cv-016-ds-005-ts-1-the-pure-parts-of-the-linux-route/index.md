[< Parent](../index.md)

# CV-016.DS-005.TS-1 - The Pure Parts of the Linux Route

**Status:** 🔵 In progress. Built test first on the branch (`3e59c90e`) and checked on the Mac; waiting for the Navigator's validation. Opened by [CR352](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr352-build-the-pure-parts-of-the-linux-route.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that the Linux route's checks run on the Mac without a runner or a server,
As the engineering team,
I want the names, addresses, manifests and the descriptor check as pure functions in `linux_release.mjs`,
So that the route's stages and their tests rest on parts proven one by one.

## Outcome

In `scripts/linux_release.mjs`, tested on the Mac: the AppImage's name and its address under `artifacts/`, the manifest for `linux` and `linux-x86_64` with the fields the Windows one has, the checksums line, the stable download address (`downloads/linux/nautilus-latest-amd64.AppImage`), the GitHub asset name, and `verifyLinuxAppImageDescriptor`, which refuses a file that is not the one the tag built.

## Acceptance Behavior

```text
Given a descriptor and the bytes of an AppImage
When the route checks them against the tag's version and revision
Then it accepts the file the tag built, and refuses another version, another revision,
  another identifier, another name or other bytes, naming each difference
```

## Tests First

- Tests in the shape of `windowsRelease.test.mjs`: names and addresses, manifest paths for `linux` and `linux-x86_64` per retained version, the manifest's fields, the checksums line, and one test per refusal of the descriptor check.
- The stable download name is added to the release line table (`release_line.mjs`) and a test pins it.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- `windows_release.mjs` can be mirrored almost field by field; the shared helpers (`manifestPaths`, `manifestFor`) already take targets.
- The updater's `{{target}}` is `linux`, so the manifest paths are `linux/<version>/latest.json` and `linux-x86_64/<version>/latest.json`.

## Out Of Scope

- Signing, staging and publishing (TS-2).

## Validation

The tests pass on the Mac, with the Windows and macOS route tests unchanged.

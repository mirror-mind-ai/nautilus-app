[< Parent](../index.md)

# CV-016.DS-004.TS-3 - A Workflow Builds the Linux Release on a Runner

**Status:** 🔵 In progress. The test and the workflow are written on the branch (commit `5c8707f3`); the steps still have to be run by hand on the bench (P6), and the first run on GitHub is a separate, authorized act. Opened by [CR351](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr351-build-the-linux-release-in-a-workflow.md) on 2026-12-06.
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

## What Was Built (2026-12-06)

- `.github/workflows/linux-release.yml`: on a `v*` tag and by hand, `ubuntu-22.04`, read-only token, actions pinned by the commits the Windows and macOS workflows use, no secret and no updater key; the tag check, the build libraries and `xvfb`, `npm ci`, the frontend build and suite, `cargo test --locked`, `materialize`, `npm run tauri:build:user:unsigned -- --bundles appimage`, the smoke start, the descriptor and the upload of both as `nautilus-linux-x64-appimage`.
- `scripts/linux_appimage_smoke.sh`: lists the bundle's Mirror host (`host.mjs`, `node`, `pin-receipt.json`) after `--appimage-extract`, starts the AppImage under `Xvfb`, waits for a window named after the product, and checks it is still running ten seconds later; if the mount is refused it says so and starts again with `--appimage-extract-and-run`.
- `scripts/linux_release.mjs`: `describe`, the descriptor of the AppImage (version, tag, revision, size, SHA-256, platform `linux-x86_64`, unsigned), as `windows_release.mjs` does for the installer. The verification and the signing are DS-005's.
- Tests: `linuxRelease.test.mjs` (the descriptor and the command) and `linuxReleaseWorkflow.test.ts` (the workflow's shape), written first and seen failing, now passing on the Mac with the neighbours (`linuxAppImageOnly`, the carry suite).

**A finding of the work.** The frontend suite is a step of the workflow, and on Linux (ext4) the carry test that expects a clone was one of the two failures the setup guide records. It now runs only on macOS, where `cp -c` clones; the zip test was already skipped where `tar` cannot write a zip. Whether the whole suite is green on Linux is not shown yet: it is one of the bench's steps.

## Not Yet Shown

- The steps run by hand on the bench in the workflow's order (the build libraries, the suite, `cargo test`, the smoke script on the AppImage of US-1, the descriptor).
- That a GitHub runner starts the AppImage under `Xvfb` the way the bench's VM does. The smoke script sets `LIBGL_ALWAYS_SOFTWARE` and `WEBKIT_DISABLE_DMABUF_RENDERER` for a machine without a GPU; whether the runner needs them or more is the first run's to say.

## Record: the steps run by hand on the bench, 2026-12-06 (P6, in progress)

The patch applied on the bench's clone (`9e409003`). Then, one step at a time:

| Step | Result |
|------|--------|
| Build libraries and virtual display | `patchelf` and `xvfb` installed; `Xvfb` and `xwininfo` on the PATH (`x11-utils` was there) |
| `scripts/linux_appimage_smoke.sh` on the AppImage of US-1 | **passed**: `host.mjs`, `node` and `pin-receipt.json` in the bundle, a window named "Nautilus for Mirror" under `Xvfb`, still running ten seconds later, `exit: 0`. The GPU variables of the script were set; whether the runner needs them is not shown |
| `linux_release.mjs describe` on a copy named as Tauri names it | **passed**: version `0.4.0-alpha.36`, tag, revision of the clone's head, 133016056 bytes, SHA-256, `platform: linux-x86_64`, unsigned; the AppImage copied beside `linux-release.json` |
| Frontend suite (`npx vitest run`, clean environment) | **443 files passed, 3778 tests passed, 14 skipped, none failed** (198 s): the Linux suite is green, which the skip of the macOS-only clone test made possible |

Still to run by hand: `cargo test --locked` and the type-check and build of the frontend, the same as the workflow runs. The Rust tests passed at the merge of DS-003 (677); this run repeats them with the TS-1 tests.

## Record: the rest of the steps, 2026-12-06

| Step | Result |
|------|--------|
| `cargo test --locked` (clean environment) | **679 passed, 0 failed, 14 ignored** (32 s) |
| `npm run build` (the type-check and the frontend build) | **failed first, and the failure was the story's own**: `tsc` checks the tests and the frontend has no Node types, so `linuxReleaseWorkflow.test.ts` did not compile (`node:fs`, an implicit `any`); Vitest does not type-check, which is why its run was green. Fixed by reading the files the way the other workflow tests do (`d1af9ebd`), applied on the bench, and the build then ended `exit: 0` |
| The AppImage build with `--bundles appimage` | **not repeated**: it is the command of US-1 (11 min 32 s) with a flag the channel script forwards (`process.argv.slice(3)`, as the Windows build forwards `--bundles nsis`) and a target the Linux config already names |

**What a hand run on the bench cannot show, and the first run on GitHub will:** the bench is Ubuntu 24.04 based and the runner is Ubuntu 22.04, so the build libraries' names and versions there (`libwebkit2gtk-4.1-dev` on 22.04, `patchelf`) are read from the plan and not measured; whether `Xvfb` on the runner needs the GPU variables or more; whether the runner can mount the AppImage (the smoke script falls back and says so); and the build's time against the 90 minutes the job allows.

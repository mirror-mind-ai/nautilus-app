[< Story](index.md)

# Delivery Story Plan - CV-018.DS-003

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-04 ("plano da DS-003 aprovado"), with its five decisions as proposed.

## Delivery Story

The arm64 Publication Route

## Pull

Pulled on 2026-12-04, with the acceptance of DS-002, whose bundle this route publishes. DS-004 uses it for the first arm64 release (the Navigator dropped the rehearsal on 2026-12-04).

## Objective

The publisher can take an arm64 bundle built from a tag to the host with one confirmed command, and every URL it touches is verified, without any change to what the x64 and Windows routes publish.

## Child Work Packages

- CV-018.DS-003.TS-1
- CV-018.DS-003.TS-2
- CV-018.DS-003.TS-3
- CV-018.DS-003.TS-4
- CV-018.DS-003.US-1

## Prepare

**Read from the code on 2026-12-04 (not run).**

- The Windows route is the model: `scripts/windows_release.mjs` has `plan`, `prepare` (finds the CI run for the tag's commit with `gh`, downloads the artifact, verifies the descriptor, signs with the local key, checks the signature against the public key, stages, builds a confirmation), `publish --yes` (uploads the GitHub release assets, copies to the host over `ssh`/`scp`, verifies every published URL, writes the evidence, commits and pushes it) and `reset`. Stages are recorded so a failed run resumes.
- DS-001 gave the arm64 lane, the archive name, the plan and the manifest, `assertArchiveArchitecture` and `verifyPublishedLane`; DS-002 gave the descriptor and its `verify`.
- `publish` pushes the `HEAD` of the checkout it runs in. The Windows release of alpha.30 was published from a dedicated worktree for that reason, and this route does the same.
- The x64 download is `downloads/macos/nautilus-latest.dmg` with `downloads/macos/latest.json`; the Windows one `nautilus-latest-setup.exe` (`CURRENT_RELEASE_LINE.windowsDownloadAlias`).
- The updater signature is minisign, made with `tauri signer sign` and the key `~/.mirror-desktop-updater/alpha/updater.key`; the public key is in the user channel configuration and is the one the arm64 overlay keeps.

**Risks.**

- **A name that collides.** The arm64 download must not overwrite the x64 alias or its `latest.json`, which the site reads. The names are new (`nautilus-latest-arm64.dmg`, `latest-arm64.json`), and a test compares the arm64 set of names with the x64 and Windows sets.
- **Retained versions for a new lane.** The lane `macos-arm64/<current>/latest.json` must exist for every arm64 version an installed app can be on. The x64 route derives retained versions from all tags; for arm64, versions before the first arm64 release have no arm64 apps. The plan proposes taking them from the releases that carry an arm64 asset (below), so the first release has one lane file and no phantom ones.
- **A half-published release.** Order matters: the archive and the download alias are uploaded before the manifests that point to them, so no app is offered an archive that is not there yet; verification then reads every URL, as the other routes do.
- **Pushing the wrong HEAD.** `publish` pushes the evidence commit from wherever it runs. The route cannot tell a dedicated worktree from the shared checkout, so the guide says to run it from a dedicated worktree, as for Windows, and the confirmation prints the branch and commit that would be pushed.
- **The key.** The route reads it from the publisher's machine like the others, never from CI and never logs it. A test checks that the source names no key content and that the confirmation payload carries none.
- **Nothing is published by this story.** The tests use fakes for `gh`, `ssh`, `scp` and HTTP, as `windowsRelease.test.mjs` does.

## Decisions to Confirm Before Implementation

1. **The route lives in `scripts/macos_arm64_release.mjs`**, which already holds `describe` and `verify`, with `plan`, `prepare`, `publish` and `reset` added, as the Windows script holds all of its. Proposed: yes.
2. **The download is `downloads/macos/nautilus-latest-arm64.dmg`, described by `downloads/macos/latest-arm64.json`**, and the GitHub release gets the DMG and a `SHA256SUMS-macos-arm64.txt`. The x64 `latest.json` and alias are not touched. Proposed: yes.
3. **Retained arm64 versions are those whose GitHub release has an arm64 DMG asset, plus the version being published.** Proposed: yes.
4. **The route runs only after the x64 route** (the tag and the GitHub release must exist), and refuses otherwise. Proposed: yes.
5. **The evidence is `docs/update/<slug>-macos-arm64-publication-<date>.md`**, committed and pushed from the worktree, as the others. Proposed: yes.

## Scope

- **TS-1** names, lanes and the download's staging: it lifts the guard that DS-001 put on staging a DMG for arm64, with the arm64 alias.
- **TS-2** verification of the published arm64 set, reusing `verifyPublishedLane`.
- **TS-3** the four commands, the stages, the confirmation and the evidence.
- **TS-4** the guide, `docs/release/macos-arm64-release.md`, and a link from the release guides.
- **US-1** the Navigator reads the `plan` output and the confirmation from a fake run.

Out of scope: a real publication, the first release and the app that polls it (DS-004), the site (DS-005), the voice component (CR326), notarization.

## Order

TS-1, TS-2, TS-3, TS-4, US-1.

## Done Condition

As in the [story](index.md).

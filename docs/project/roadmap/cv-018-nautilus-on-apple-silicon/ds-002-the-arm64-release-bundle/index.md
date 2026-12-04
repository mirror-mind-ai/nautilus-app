[< CV-018](../index.md)

# CV-018.DS-002 - The arm64 Release Bundle

**Status:** ✅ Done. Accepted by the Navigator on 2026-12-04 ("aceito a DS-002") after the first run and the checks from outside; the code is on the branch `cv-018-nautilus-on-apple-silicon` and enters `main` when the Navigator says so. See the [plan](plan.md) and the [test guide](test-guide.md).

## Outcome

A tagged workflow on GitHub's arm64 runner builds the user-channel Nautilus for Mirror as a native arm64 app, sealed ad hoc, without the updater signature and without any key, and hands the publisher what DS-003 needs: the `.app` packed as the updater archive, the DMG, and a descriptor that binds those bytes to the tag and the revision. Nothing is published, and the app is not opened by the workflow.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-002.TS-1](cv-018-ds-002-ts-1-an-arm64-release-build/index.md) | An arm64 Release Build | Technical Story | One command builds the user channel for arm64 from the user configuration, the unsigned overlay, the arm64 update overlay and an ad hoc seal, and the preflight reads the merged result as an arm64 build | ✅ Done (`ee4af50f`) |
| [CV-018.DS-002.TS-2](cv-018-ds-002-ts-2-a-descriptor-that-binds-the-bundle-to-its-tag/index.md) | A Descriptor That Binds the Bundle to Its Tag | Technical Story | The archive and the DMG are described with their digests, version, revision and architecture, and a descriptor that does not match the tag is refused | ✅ Done (`48e9b69b`) |
| [CV-018.DS-002.TS-3](cv-018-ds-002-ts-3-the-arm64-release-workflow/index.md) | The arm64 Release Workflow | Technical Story | On a tag, the arm64 runner builds, checks, seals, packs and uploads the bundle, with a read-only token and no secret | ✅ Done (`986c965e`), first run green |
| [CV-018.DS-002.US-1](cv-018-ds-002-us-1-take-the-bundle-and-check-it-from-outside/index.md) | Take the Bundle and Check It From Outside | User Story | The Navigator downloads the artifact and checks identity, architecture, the lane inside the app and the digests, without opening the app | 🟡 Candidate |

## Done Condition

A run of the workflow on a branch (the tag guard is for tags) leaves an artifact whose app, archive and DMG pass the checks from outside, and no secret was present in the run.

## What Was Built (2026-12-04)

Same branch, `cv-018-nautilus-on-apple-silicon`, cut from `origin/main` at `2e883dc5`.

- **TS-1** (`ee4af50f`): mode `build-user-arm64` in `scripts/mirror_desktop_channel.mjs` (`npm run tauri:build:user:arm64`) composes the user channel, the unsigned overlay, the arm64 update overlay and `src-tauri/tauri.macos-adhoc.conf.json`, in that order, and refuses to run unless the host is an arm64 Mac, before it looks for a key or copies a runtime. Run on this Intel Mac, it stops with that message. The user and unsigned builds are untouched. Tests first: 5 red.
- **TS-2** (`48e9b69b`): `scripts/macos_arm64_release.mjs` with `describe` and `verify`. Written before its tests this time, not after: the tests that pass afterwards show the behavior, not that they could fail, so the refusals (another revision, an altered file, another architecture, an archive without one app at its top or with `.DS_Store`, an x64 app) were each checked by a case that hits them.
- **TS-3** (`986c965e`): `.github/workflows/macos-arm64-release.yml`, on `v*` tags and by hand, read-only token, no secret, nothing signed; steps in the order the tests assert. Tests first; one test then failed for a wrong needle in the test itself, and was fixed.

**Run.** The whole suite in a clean environment (`/usr/sbin` on the PATH): 438 files, 3721 passed, 12 skipped, 0 failed. A stray folder named `~` appeared once in the worktree after a full run (npm's cache and logs); it came from a test that calls npm with a scratch HOME, none of the new ones, and was removed.

**What this does not show.** The workflow has never run: not the seal, not the DMG with `hdiutil`, not the grep of the lane in the executable, not the artifact. That is US-1, and it needs the branch pushed and the workflow dispatched, which the Navigator has not asked for.

## First Run and Checks From Outside (2026-12-04)

The branch `cv-018-nautilus-on-apple-silicon` was pushed (head `986c965e`) at the Navigator's word. A manual dispatch failed with
`HTTP 404: workflow macos-arm64-release.yml not found on the default branch`: GitHub dispatches only a workflow that is on the default
branch. The Navigator chose a temporary push trigger on the branch (`fab5f470`), which started run `47430592574`, and a revert
(`8a38721b`) removed it; the revert's push started no run, and `origin/main` stayed at `2e883dc5`.

**The run.** Green on its first try, all 16 steps, on the arm64 runner; the tag guard and the `macos.yml` check were skipped because
the ref was a branch, so they have not run yet and only a tag run will show them. The version in the tree on this branch is
`0.4.0-alpha.34`, so the artifacts carry it (the branch was cut from `origin/main` before alpha.35).

**Checked from outside** (artifact downloaded to an empty folder, `python3 -I`, nothing executed; the DMG mounted read-only):

| Check | Result |
|-------|--------|
| digests and sizes of archive and DMG against the descriptor | match |
| archive members | one `Nautilus for Mirror.app` at the top; no `._`, `__MACOSX` or `.DS_Store` |
| identity | `ai.mirrormind.nautilus`, name `Nautilus`, version `0.4.0-alpha.34` |
| main executable and the embedded Node | both `Mach-O 64-bit executable arm64`; runtime receipt `darwin-arm64` |
| updater URL inside the executable | only `https://updates.mirrormind.sh/nautilus/macos-arm64/{{current_version}}/latest.json`; the shared lane appears 0 times |
| seal | `Signature=adhoc`, `TeamIdentifier=not set`, `Sealed Resources` version 2 with 808 files; `codesign --verify --strict` says valid |
| DMG | holds the app and an `Applications` link; the app is arm64, verifies, and is identical to the one in the archive (same CDHash `9302e75f`, `diff -r` clean) |

So the three open questions of the plan are answered by this run: the seal covers the resources, `hdiutil` makes the DMG on the runner, and
the lane is readable in the executable. Not shown: that the app opens (DS-004, on a real Apple Silicon Mac), and the tag path. Observation,
not this story's work: `LSMinimumSystemVersion` is `10.13` in the bundle, while the project's floor is macOS 12 (`config/runtime-compatibility.json`).
The folder with the downloaded files is `~/Downloads/nautilus-arm64-release-check.W7VZ1n`; the artifact expires in 30 days.

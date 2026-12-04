[< CV-018](../index.md)

# CV-018.DS-004 - The First arm64 Release, to Its One Tester

**Status:** 🔵 In progress. Pulled by the Navigator on 2026-12-04; re-planned the same day when the Navigator dropped the rehearsal ("eu nao queria fazer um rehearsal e depois ter que pedir pra ele instalar novamente a versao de producao"). The [plan](plan.md) was approved the same day, and the [test guide](test-guide.md) holds the checks.

## Outcome

The first arm64 release is a real release on the production channel, and the only person who uses it is the tester with an Apple Silicon Mac (Vinicius, an M3), who installs it in place of the Intel build. The site does not offer it and nobody else is told, until it has proved itself with him. It is shipped through the route of DS-003, and the proof that the app updates itself on arm64 is the next real release.

## Why There Is No Rehearsal (Navigator, 2026-12-04)

A rehearsal would have meant a build on another channel, a second install and then a return to production for the tester. He is the only arm64 user; the arm64 lane holds only arm64 manifests, so a mistake cannot reach an Intel or Windows app; and nothing is advertised. The production channel is therefore the test bench, and the safety is in the route (the checks of DS-001 to DS-003, a `prepare` that writes nothing, a confirmation, a blocking verification) and in the way back.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-004.TS-1](cv-018-ds-004-ts-1-the-arm64-steps-in-the-release-procedure/index.md) | The arm64 Steps in the Release Procedure | Technical Story | The release guide and the Journey's instruction say that the arm64 route follows the Intel and Windows ones, and under what word | 🟢 Built, on `main` since `2563f1d9` (`05b66c4f`) |
| [CV-018.DS-004.US-1](cv-018-ds-004-us-1-the-release-and-the-install-on-a-real-mac/index.md) | The Release and the Install on a Real Mac | User Story | A release carries the arm64 bundle; the tester installs it from the DMG in place of the Intel app, opens it, and reports | 🟡 Candidate |
| [CV-018.DS-004.US-2](cv-018-ds-004-us-2-the-update-to-the-next-release/index.md) | The Update to the Next Release | User Story | On the next release, the arm64 app offers the update, installs it and reopens on the new version with the tester's data | 🟡 Candidate |

## Done Condition

The tester's arm64 app updated itself to a later release and works, and the Navigator accepts the report. Only then does DS-005 (the site) offer the arm64 build to others.

## What Was Built (2026-12-04)

**TS-1** (`05b66c4f`, on `main` since the merge `2563f1d9`): `npm run release:macos-arm64`, like `release:windows`; the macOS release guide
names the arm64 route as the third, after the Intel and Windows ones and under the same word, says that `prepare` writes nothing and may run
before the word and that `publish --yes` is a release act from a dedicated worktree; the arm64 guide says that, while the build settles with its one
tester, the site does not offer it. Tests first, red then green (58 passed in the related files).

**The Journey's own release instruction is not changed.** It lives in the Journey's briefing in Mirror ("publish --yes only on the Navigator's
'publique a alpha.N'") and changing it is a Mirror mutation that the Navigator has not asked for; the repository's guide now says where arm64 falls.
If the Navigator wants the briefing to name the arm64 route, it is one line, on his word.

**US-1 and US-2 wait on the Navigator**: a release that carries CV-018 (its code is on `main` since the merge `2563f1d9`) and the tester.

## What the First arm64 Release Needs (read on 2026-12-04, not run)

State found: `alpha.35` was published on 2026-12-04 (tag `v0.4.0-alpha.35`, GitHub release 18:03Z); `main` is at `0.4.0-alpha.34` and carries CV-018; the CI of macOS and Windows is green on `main`. The next release is `alpha.36`.

**Blocking, and the Navigator's to decide**

1. **Bring alpha.35 into `main`.** `release/v0.4.0-alpha.35` is not an ancestor of `main`. It adds only the version bump (`package.json`, `Cargo.toml`, `Cargo.lock`, `tauri.conf.json`), the release note, its index line and three evidence files; a trial merge (`git merge-tree`) has no conflict. Without it, `main` would release a version below the one already published. As for alpha.33 and alpha.34, the release branch is merged into `main`, and pushed.
2. **A release to carry it.** CV-018 changes no Intel or Windows app behavior, so alpha.36 is a release whose news is the arm64 bundle and the routes; it needs a release note that says so and replaces the line "Still Intel-only and unsigned on macOS" for this release. The Navigator decides whether alpha.36 waits for other work.
3. **The word "publique a alpha.36".** The x64 route, then the Windows route, then the arm64 route, each from a dedicated worktree cut from the tag or `origin/main`.

**Mine to do, once the Navigator opens 1 and 2**

4. Cut the release worktree from `origin/main` after the merge, run `release:deploy prepare`, and write the release note with the arm64 sentence.
5. **Dispatch `macos.yml` on the release branch head before tagging.** The arm64 workflow checks, on a tag, that a green `macos.yml` run exists for that revision; that workflow runs only on `main`, pull requests and by hand, so a release-branch commit has none. Skipping this stops the arm64 workflow at its second step (the message says what to do); doing it first costs one dispatch.
6. After the tag, check the arm64 workflow run on it: it has so far run only from a branch (the tag guard and the `macos.yml` check were skipped), so the tag path is the first run of those two steps.
7. Run `release:macos-arm64 prepare` for real (writes nothing to the host or GitHub), read the confirmation with the Navigator, and only on the word run `publish --yes` from a dedicated worktree.

**Not proven yet, and worth saying out loud**

- The x64 route's verification now fetches two lanes (`darwin`, `darwin-x86_64`) where it fetched three; the code and its tests are green, but no real release has run with it. Old `darwin-aarch64/` manifests stay on the host and are not polled.
- `prepare`, `publish --yes`, the real signer, `gh run download` and `gh release upload` for arm64 have not run for real.
- The tester's side: the Navigator gives him the arm64 DMG address after publication; he closes the Intel app, replaces it, opens it from the context menu the first time, and reports (US-1).

**Not blocking:** CR325 (the arm64 watcher in CI) and CR326 (voice), both outside this release; the site (DS-005), which waits for the gate in its plan.

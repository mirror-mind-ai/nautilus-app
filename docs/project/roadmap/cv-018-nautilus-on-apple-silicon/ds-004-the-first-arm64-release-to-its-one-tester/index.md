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

## Prepared (2026-12-04)

At the Navigator's word the release branch of alpha.35 was merged into `main` with `--no-ff` (`cd7807a2`; version now `0.4.0-alpha.35`; the whole suite on the
result: 441 files, 3760 passed, 10 skipped) and **alpha.36 was prepared** on `release/v0.4.0-alpha.36`, worktree `~/.cache/nautilus-release-alpha36`, cut from the local
`main` (not pushed): the version bump and the release note (`eb05931f`), then the generated preparation evidence. No push, tag, GitHub release or publication was made.

- **What the release is.** Since alpha.35 no file of the app changed (`src`, `src-tauri/src`, `mirror-host`, `vendor`); only scripts, workflows and configuration did. So alpha.36
  gives the Intel and Windows users an update that changes nothing but the version, and its note says so ("Nothing changes in the app you have"). Whether to wait for other work is
  the Navigator's. The note's digest is what the app shows people who are offered the update.
- **Gates, run for real** with a clean environment, a throwaway `HOME` (the shell of this session carries the production `MIRROR_*` and `PI_*` variables, so the route was not run with
  it), the updater key through a read-only link and `CARGO_HOME` and `RUSTUP_HOME` pointing at the real toolchain: preflight ready, `npm test` passed, frontend build passed, `cargo test`
  passed (676 passed, 15 ignored), `alpha:build` built. Artifacts: `Nautilus for Mirror_0.4.0-alpha.36_x64.dmg`
  `7b8a16daa81d28bcc634220028966cbd5aa4961250d0061e478506a3ee09886c` and `Nautilus for Mirror.app.tar.gz` `c67368fe3b3eb12285dd0e0e475a68f9c94aa25236a3d5bf65efa2c044905193`.
- **First real use of the two-lane change:** the derived manifest paths are 36 under `darwin/` and 36 under `darwin-x86_64/`, none under `darwin-aarch64/`.
- **The arm64 bundle does not exist yet.** It is built by `macos-arm64-release.yml` from the tag, and the tag is made by `publish --yes`. A way to see it first: with `main` and the release branch pushed,
  dispatch that workflow and `macos.yml` on the release branch head; the run's revision is the one the tag will have, so the route's `prepare` accepts it, and the artifact can be checked
  from outside before anything is tagged. That needs two pushes, which are the Navigator's.
- **What `publish --yes` of the x64 route will do**, as its confirmation lists: commit and push `main`, create and push the annotated tag, create the GitHub prerelease with the DMG,
  stage and publish the updater artifacts and manifests, verify every polled URL, and emit and commit the evidence. Then the Windows route, then the arm64 route.

## The arm64 Bundle of alpha.36, Built Before the Tag (2026-12-05)

At the Navigator's word `main` (`c2523cdc`) and `release/v0.4.0-alpha.36` (`c9f11618`) were pushed, and `macos.yml` and `macos-arm64-release.yml` were dispatched on the
release head. No tag, GitHub release or publication was made.

| Run | Result |
|-----|--------|
| `macOS arm64 release` on the release head (`47515896152`) | green |
| `macOS` on the release head (`47515893372`) | green |
| `macOS` and `Windows` on the push of `main` (`47515877412`, `47515877404`) | green |

The `macos.yml` run on the release head is the one the arm64 workflow looks for on a tag, so the tag run's check will find it. The tag guard and that check were skipped here (the ref is a branch)
and have still not run.

**The artifact, checked from outside** (empty folder `~/Downloads/nautilus-alpha36-arm64-check.zm2Y1C`, `python3 -I`, nothing executed, the DMG mounted read-only):

- the digests and sizes of the archive (`90fec4c5…cdd578`) and the DMG (`13891177…07ef56`) match the descriptor, which names `v0.4.0-alpha.36` at revision `c9f11618abb162ffb67a1b3b82efbcb3ab644040`;
- the archive holds one `Nautilus for Mirror.app` at its top and no stray file; identity `ai.mirrormind.nautilus`, name `Nautilus`, version `0.4.0-alpha.36`;
- the main executable and the embedded Node are `Mach-O 64-bit executable arm64`; the runtime receipt says `darwin-arm64`;
- the executable names only `https://updates.mirrormind.sh/nautilus/macos-arm64/{{current_version}}/latest.json`, and the shared lane appears 0 times;
- the seal is ad hoc, `TeamIdentifier` not set, `Sealed Resources` version 2 with 808 files, and `codesign --verify --strict` says valid;
- the DMG holds the app and an `Applications` link, and its app is the archive's app (`diff -r` clean, the same CDHash `98927edb`);
- the route's own `verify` accepts the folder for this version and revision, and refuses it for another revision.

The tag will point at the same commit, so a run on the tag rebuilds the same sources. The bytes differ between builds, as a comparison of this artifact with alpha.34's showed (another
revision, other digests); the route signs whatever the run it selects produced.

Still not seen: the app opening, the tag path of the workflow, `prepare` with the real `gh` and signer, and `publish --yes`.

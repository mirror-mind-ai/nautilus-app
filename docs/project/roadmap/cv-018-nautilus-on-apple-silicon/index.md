[< Roadmap](../index.md)

# CV-018 - Nautilus on Apple Silicon

**Status:** ✅ Done 2026-12-19, the Navigator's word: the arm64 build is on the site and the tester has updated through the app. Captured and approved on 2026-12-04 by the Navigator, after a native arm64 build
(CR300) was opened by a tester on an Apple Silicon Mac and worked normally. DS-001, DS-002 and DS-003 are Done (2026-12-04); DS-004 is pulled. The work was merged into `main` on 2026-12-04 (`2563f1d9`, the Navigator's word; no push, no release). It was on the branch `cv-018-nautilus-on-apple-silicon`
(worktree `~/.cache/nautilus-cv018`).

## Outcome

A person with a Mac that has an Apple chip downloads, from the site, the build of Nautilus for Mirror made for
their Mac, opens it as a native app, and later runs the app's own update, which brings the archive of the same
architecture. Intel Macs and Windows are served exactly as they are today. The first arm64 build has no voice
component, and says so.

## Why (Navigator, 2026-12-04)

The Navigator wants to say, honestly, that Nautilus works on a Mac, and not only on an Intel one. Today the only
macOS build is Intel. On an Apple Silicon Mac it runs under Rosetta 2, and the first test person with an M3
reported that this build froze on its first opening (CR299, the cause is a hypothesis: a cold translation of the
Node runtime takes longer than the host's first-line wait). The native build, made on GitHub's arm64 runner and
sent to the same person, worked normally (CR300).

## What Is Known (read from the repository and from runs, 2026-12-04)

- The native arm64 bundle builds on the `macos-latest` runner and passes the checks of
  `scripts/verify_macos_bundle.sh`; the pin already carries an arm64 Node, and the Rust shell picks the runtime
  by architecture (CR300).
- The x64 runtime layer runs under Rosetta on an Apple Silicon runner, 8 of 8 real-host tests; its first Node
  call took 18 to 24 s against a 10 s wait (CR299).
- **The app does not poll `darwin-aarch64`.** The endpoint has `{{target}}` and no architecture; the updater
  plugin resolves `{{target}}` to `darwin`, so every installed app, of either architecture, polls
  `darwin/<version>/latest.json`, which names the one x64 archive. An arm64 app built from the user channel
  would be offered the x64 archive, and the updater would install it (it checks the signature, not the
  architecture).
- The release scripts still publish the x64 manifest under `darwin-aarch64/`, a path nobody polls and that would
  mislead whoever reads it.
- The Windows release is the model for a second route: a tagged workflow builds without the updater signature,
  and a script on the publisher's machine fetches, signs with the key that never enters CI, and publishes after
  the macOS route.

## Decisions (Navigator, 2026-12-04)

| Decision | Reason |
|----------|--------|
| One download per architecture, not a universal build | A universal build would carry a Node runtime for each architecture in every download |
| An arm64 app polls a path that only holds arm64, and no arm64 manifest ever shares a path with an x64 one | The updater does not check the architecture of the archive it installs; the path is the only guard |
| The installed x64 apps and the Windows app keep their endpoint, untouched | The existing fleet is the risk; the arm64 build gets its own configuration |
| The arm64 route runs after the macOS x64 route, in the mold of the Windows one | A failure on arm64 must neither block nor half-publish an x64 release |
| The first arm64 build has no voice | The component exists only for macOS x64; [CR326](../../refinement/rs033-voice-fixes-and-improvements/cr326-add-the-voice-component-to-the-arm64-build.md) adds it later |
| An installed Intel app does not move to arm64 on its own | It updates as x64; whoever wants the native build downloads it once |

## Not in This Capability

Apple signing and notarization (CV-009, waiting on Apple, will replace the ad hoc seal on both architectures);
the cold-start wait of the Intel build under Rosetta (CR299's follow-up, to be measured before it is changed);
a hint in the Intel app that a native build exists; the pages of the site, which belong to another Journey and
are the Navigator's hand-off.

## Delivery Stories

| Code | Story | Outcome | Status |
|------|-------|---------|--------|
| [CV-018.DS-001](ds-001-the-update-lane-that-cannot-serve-the-wrong-architecture/index.md) | The Update Lane That Cannot Serve the Wrong Architecture | An arm64 app polls a path of its own and no step of the release can put an x64 archive there | ✅ Done |
| [CV-018.DS-002](ds-002-the-arm64-release-bundle/index.md) | The arm64 Release Bundle | A tagged workflow builds the arm64 user-channel app without the updater signature, sealed ad hoc, and hands the publisher the `.app`, the updater archive and the DMG | ✅ Done |
| [CV-018.DS-003](ds-003-the-arm64-publication-route/index.md) | The arm64 Publication Route | A script on the publisher's machine fetches the bundle, checks its architecture, signs the archive with the local key, publishes it with its own manifest and download, and verifies it, after the x64 route | ✅ Done |
| [CV-018.DS-004](ds-004-the-first-arm64-release-to-its-one-tester/index.md) | The First arm64 Release, to Its One Tester | The first arm64 release goes out on the production channel and only the one tester with an Apple Silicon Mac uses it, replacing his Intel build; the proof that the app updates itself on arm64 is the next release | ✅ Done |
| [CV-018.DS-005](ds-005-the-site-offers-both/index.md) | The Site Offers Both | The site's downloads and install guides name both builds and drop "Intel only" (other Journey; the Navigator's hand-off) | ✅ Done |

DS-004 is the only gate that needs an arm64 Mac and a person. The Navigator dropped the rehearsal (2026-12-04): the tester is the
only arm64 user and nothing is advertised, so the production channel is the bench and the site waits until he is satisfied.

## Done Condition

On a real Apple Silicon Mac, a person downloads the arm64 build from the site, opens it, is offered the next
release through the app, updates, and finds the app on the new version with the data they had; an Intel Mac
and a Windows PC, on the same day, update exactly as before.

## Merge (2026-12-04)

The branch `cv-018-nautilus-on-apple-silicon` was merged into `main` with `git merge --no-ff` at the Navigator's word, as `2563f1d9`: DS-001 to DS-003 and
DS-004.TS-1, twelve code commits and no conflict (the two sides shared no file). The whole suite ran on the merged result in a clean environment
(`/usr/sbin` on the PATH): 441 files, 3758 passed, 10 skipped, 0 failed. The Rust crate was not run: no Rust file changed, only JSON
configuration. The merge implies no push and no release; `origin/main` is where it was, and the branch on the remote is at `8a38721b`, behind
the local branch by the last two commits.

### A defect found by the Windows CI, and its fix (2026-12-04)

Pushing the merge started the CI of both systems. macOS passed; Windows failed with 15 tests of the arm64 work, all mine: the check
for an app's executable looked for `/Contents/MacOS/` in a path that a Windows runner builds with backslashes ("holds no executable"),
and two tests compared against hard-coded forward-slash paths. The suites had been run on macOS only, and the Windows CI runs the whole
suite, so the failure was found only after the push. The fix is `isBundleExecutable`, which reads either separator, with a test that feeds it
a Windows-style path (red first), and expected command paths built with `resolve`. It was merged as `fdcab89b` at the Navigator's word, and
the whole suite on the result passes (441 files, 3759 passed, 10 skipped). Whether Windows is green is read from the CI run of the push that
follows. The release branches of alpha.34 and alpha.35 were cut before the merge and did not carry the defect.

**The second round (2026-12-04).** The push of `fdcab89b` left three tests red on Windows: two order checks looked for `manifests/macos-arm64` in commands
that carry the platform's separator, and the archive listing, which `tar -t` ends with a carriage return on Windows, hid a stray `.DS_Store`
(the carriage return is a hypothesis; the fix handles it and a test feeds it CRLF). This time the branch was pushed and `windows.yml` was dispatched
on it before anything reached `main`: run `47444618126`, green. The fix was merged as `ea496d49` and the whole suite on the result passes (441 files,
3760 passed, 10 skipped). Lesson kept: the Windows CI runs the whole suite, so a change that adds tests with paths, line ends or `tar` is
dispatched on Windows from its branch before it is merged.

CV-018 stays In progress: DS-004's US-1 and US-2 need a release that carries it and the tester, and DS-005 (the site) is not started.

## Closure (2026-12-19)

The Navigator closed this capability: the arm64 bundle is on the site (DS-005, read on the live page the same day) and the tester has updated through the app (DS-004). Left open elsewhere: the voice component for the arm64 build, [CR326](../../refinement/rs033-voice-fixes-and-improvements/cr326-add-the-voice-component-to-the-arm64-build.md) in RS033, and signing, which waits on CV-009.

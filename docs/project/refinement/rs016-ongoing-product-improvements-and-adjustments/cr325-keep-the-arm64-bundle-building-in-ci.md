[< RS016](index.md)

# CR325: Keep the arm64 Bundle Building in CI

**Status:** in_progress 2026-12-04. The plan was approved by the Navigator the same day ("Plano ok, siga a sequência que vc
sugeriu").
**Driver:** Navigator
**Delivery:** `cr325-arm64-bundle-in-ci`
**Requested:** on 2026-12-04, after Vinicius reported that the native arm64 build of CR300 works normally on his Apple Silicon
Mac, and the Navigator asked whether it could now be included in CI.

## Friction

The macOS CI (`macos.yml`, CR243) runs the suites and the `real_host` tests on the arm64 runner, but nothing builds the macOS
bundle in CI: the shipped x64 bundle is made locally at release prepare, and the arm64 one exists only when someone dispatches
the manual job of CR300. A change to `src-tauri`, `mirror-host`, `scripts` or the runtime pin that breaks the arm64 bundle (its
identity, the architecture of its executable or of its embedded Node, the runtime it carries, the seal) would go unseen until
the next dispatch. A native arm64 build is now shown to work on a real Mac, so it is the build worth guarding.

Not known: how often a break falls outside the path filter below, and how steady `macos-latest` is from one image to the next.

## Planned

Change `.github/workflows/macos-arm64-test-bundle.yml`, keeping its file name because the tester's guide and CR300 cite it, so
the build and the check that CR300 added also run in CI, without publishing anything.

- **When.** On a push to `main` and on pull requests, both only when a path that shapes the bundle changes: `src-tauri/**`,
  `mirror-host/**`, `vendor/**`, `scripts/**`, `config/**`, `package.json`, `package-lock.json` and the workflow itself. A change
  that touches none of them (documents, the frontend) is already exercised by `macos.yml` and `windows.yml` and spends no
  minutes here. And by hand, as now.
- **What.** The same steps: stop unless arm64, lay out the runtime, build the evaluation bundle, check it with
  `scripts/verify_macos_bundle.sh`, seal it ad hoc and verify the seal.
- **What it leaves.** In CI nothing is packed or uploaded; the zip, its checksum and the artifact exist only on a manual
  dispatch, which is the only run whose output is handed to someone.
- **Housekeeping.** One `concurrency` group per ref that cancels a superseded run, so a pushed branch does not queue several
  builds.
- **A falsifier input** on the manual dispatch, `none` or `wrong-arch`, which makes the check expect x86_64 so the job must fail
  at the check. A green run is then known to be able to turn red.
- **A correction.** The workflow's header says the user channel's updater polls the `darwin-aarch64` manifest. It polls
  `darwin/<version>/latest.json` (CR300, corrected 2026-12-04); the comment is fixed.
- **Unchanged.** Read-only token, no secrets, actions pinned by the commits the other workflows use, the arm64 guard.

Not in this CR: building the x64 bundle in CI (it needs the target platform chosen in `prepareBundledBuild`, which belongs to the
release work), any release artifact, the updater, the DMG, the voice component or the site.

Cost: about 5 minutes a run, free on a public repository, and only for a change under the paths above.

## What Changed

Nothing yet.

## Falsifier

A manual dispatch with `falsifier: wrong-arch` on the branch must fail at the check step, not earlier or later. The triggers, the
path filter, the concurrency group and the rule that nothing is uploaded outside a dispatch are asserted by test on the file.

## Evaluation

To be written with the change.

## Validation Route

Once the branch is pushed, with the Navigator's word: a pull request that touches a file under the paths runs the job and it
passes; a pull request that touches only documents does not run it; a manual dispatch still produces the zip and its checksum;
and the `wrong-arch` dispatch is red at the check.

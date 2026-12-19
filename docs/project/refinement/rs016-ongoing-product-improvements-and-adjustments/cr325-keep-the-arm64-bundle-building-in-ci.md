[< RS016](index.md)

# CR325: Keep the arm64 Bundle Building in CI

**Status:** done 2026-12-19; the Navigator said to close it after the four checks on GitHub. Merged into `main` as `1bfcac56` (code `88165e66`), not pushed. Earlier: in_progress from 2026-12-04, the plan approved by the Navigator the same day.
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

On the branch `cr325-arm64-bundle-in-ci` (worktree `~/.cache/nautilus-cr325`), commit `88165e66`, cut from `origin/main`
at `2e883dc5`. Two files:

- `.github/workflows/macos-arm64-test-bundle.yml`: the file name is kept, the display name is now `macOS arm64 bundle`. It also
  runs on a push to `main` and on pull requests, both filtered to the eight paths of the plan; the manual dispatch stays. The
  pack and the upload carry `if: github.event_name == 'workflow_dispatch'`; the build, the check and the seal do not. One
  `concurrency` group per event and ref, cancelling a superseded run in CI but never a manual one. The `falsifier` input
  (`none`, `wrong-arch`) feeds the architecture the check expects. The header now says both architectures poll
  `darwin/<version>/latest.json`.
- `src/tests/macosArm64TestBundleWorkflow.test.ts`: the old "by hand only" check became seven checks (triggers, the path
  filters appearing in both the push and the pull request, the concurrency rule, the read-only token and no secret, upload only on
  a dispatch, the falsifier, the corrected path). Written first and seen failing, 7 red against the CR300 workflow.

## Falsifier

A manual dispatch with `falsifier: wrong-arch` on the branch must fail at the check step, not earlier or later. The triggers, the
path filter, the concurrency group and the rule that nothing is uploaded outside a dispatch are asserted by test on the file.

## Evaluation

Locally, in a clean environment with a scratch `HOME`: the workflow's tests and CR299's pass, 22 of 22, and the file parses as
YAML with the three triggers, the two identical path lists of 8 entries, the concurrency rule, and `if` only on the pack and
the upload. Only the tests related to the change were run; the full suite is for before a deploy.

Not shown, and only GitHub can: that a pull request under a listed path runs the job, that a docs-only one does not, and that
the `wrong-arch` dispatch is red at the check. None of it runs until the branch is pushed, which waits for the Navigator's word.

## Validation Route

Once the branch is pushed, with the Navigator's word: a pull request that touches a file under the paths runs the job and it
passes; a pull request that touches only documents does not run it; a manual dispatch still produces the zip and its checksum;
and the `wrong-arch` dispatch is red at the check.

## Run on GitHub (2026-12-19)

The Navigator said to do it. The branch was pushed (it had never been) and pull request #54 opened to `main`, not to be merged before he closes the CR. Observed with `gh`, on the branch at `88165e66`:

- **A pull request under a listed path runs the job:** `macOS arm64 bundle` ran on #54 and passed.
- **A documents-only pull request does not run it:** a probe pull request, with one line added to a document and the branch above as its base, ran `macOS` and `Windows` and no `macOS arm64 bundle`. The probe was closed and its branch deleted.
- **A manual dispatch still produces the zip and its checksum:** passed, and the run left the artifact `nautilus-eval-arm64-test-bundle`.
- **The `wrong-arch` dispatch is red at the check:** the run failed at "Check the bundle before it is signed or packed", after the build step passed and before the pack.

Not run: a push to `main` (the trigger exists in the file and is asserted by test; it is first seen when this merges). The CR stays `in_progress` until the Navigator closes it.

## Closure (2026-12-19)

Merged with `--no-ff` into the shared `main` at the Navigator's word. On the merged result the frontend suite ran in a clean environment: 4124 passed, 11 skipped, and two failures, both in `.tmp/cr221-visual` and `.tmp/cr222-visual`, scratch tests that `.gitignore` excludes and that exist only in this checkout; every tracked test passed. The Rust suite was not run, since the merge changes a workflow and one frontend test and no Rust file. `npm run -s roadmap:check` reads READY.

The push trigger of the workflow (a push to `main` under a listed path) is asserted by test and not yet seen on GitHub; it first runs when `main` is pushed. Pull request #54 stays open until then, and GitHub marks it merged by itself once `main` is pushed. The worktree `~/.cache/nautilus-cr325` is no longer needed.

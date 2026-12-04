[< CV-018](../index.md)

# CV-018.DS-001 - The Update Lane That Cannot Serve the Wrong Architecture

**Status:** ✅ Done. Accepted by the Navigator on 2026-12-04 ("Aceito") after reading the two dry-run plans; the code is on the branch `cv-018-nautilus-on-apple-silicon` and enters `main` when the Navigator says so. See the [plan](plan.md) and the [test guide](test-guide.md).

## Outcome

The update path of an arm64 app holds only arm64 manifests, and no step of the release can place an x64 archive
on it, by construction and by test. The installed x64 and Windows apps keep their endpoints and their manifests,
byte for byte. The story changes no app behavior; it makes the ground safe for the arm64 route of DS-002 and
DS-003.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-001.TS-1](cv-018-ds-001-ts-1-stop-publishing-the-x64-manifest-as-darwin-aarch64/index.md) | Stop Publishing the x64 Manifest as `darwin-aarch64` | Technical Story | The release scripts and the preflight no longer name `darwin-aarch64`; the manifests already on the host stay as they are and the path is never reused for arm64 | ✅ Done (`cf302804`) |
| [CV-018.DS-001.TS-2](cv-018-ds-001-ts-2-an-arm64-update-configuration/index.md) | An arm64 Update Configuration | Technical Story | A configuration for the arm64 build sets an endpoint with a fixed arm64 lane and no `{{target}}`, which the preflight accepts for that build and still demands `{{target}}` of the user channel | 🟡 Candidate |
| [CV-018.DS-001.TS-3](cv-018-ds-001-ts-3-a-publication-that-knows-the-lane/index.md) | A Publication That Knows the Lane | Technical Story | The planner, the publisher and the verification take an architecture; verification fetches the arm64 lane and refuses an archive whose executable is not arm64 | 🟡 Candidate |
| [CV-018.DS-001.US-1](cv-018-ds-001-us-1-read-the-plans-of-both-lanes/index.md) | Read the Plans of Both Lanes | User Story | The Navigator reads the dry-run plan of each lane and sees that they share no path | 🟡 Candidate |

## The Lane (decision, 2026-12-04)

The arm64 lane is `<base>/macos-arm64/{{current_version}}/latest.json`, a segment that has never been used on the
host. The old `darwin-aarch64/` folder holds x64 manifests published by earlier releases; reusing its name would
let an arm64 app at some version find an x64 manifest left there. A name no release ever wrote makes that
impossible. Those old files are harmless (no app polls them) and are not deleted: deleting served files on the
host is its own act.

## Plan of the First Slice (TS-1)

Test first, then the change, on the branch `cv-018-nautilus-on-apple-silicon`:

- `defaultTargets` in `scripts/private_update_publish.mjs` and in `scripts/release_deploy.mjs` become
  `["darwin", "darwin-x86_64"]`; the expected targets of `scripts/self_update_preflight.mjs` follow.
- The two tests that name the old list (`windowsRelease.test.mjs` and `selfUpdatePreflight.test.mjs`) are changed first
  and seen failing, and a new test says that neither script's default targets name `darwin-aarch64`, and that the
  `darwin` and `darwin-x86_64` lanes are still published.

## Needs From the Navigator

- The word to merge the branch into `main` when a unit of coherence is validated, and separately the word to
  push and to release. Nothing here publishes.

## Done Condition

TS-1 to TS-3 are built and tested; a plan of a publication for each architecture names only its own lane; a
test shows that the x64 lane's and Windows' endpoints and manifests are unchanged.

## What Was Built (TS-1, 2026-12-04)

On the branch `cv-018-nautilus-on-apple-silicon` (worktree `~/.cache/nautilus-cv018`), commit `cf302804`, cut from
`origin/main` at `2e883dc5`. `defaultTargets` is now one exported constant in `scripts/private_update_publish.mjs`,
`["darwin", "darwin-x86_64"]`, which `scripts/release_deploy.mjs` imports in place of its own copy, and the expected
targets of `scripts/self_update_preflight.mjs` follow. Tests first, three red before the change: the new one on the
lanes and the plan, the preflight's expectation and the wiring check of the macOS route. After it, the four related
files pass (58 passed, 8 skipped by their own condition); the full suite was not run, as is usual before a deploy.

What this does not show: it changes what the next release writes to the host, and nobody has run a release with it.
The next macOS release will publish two lanes where it published three, and its verification will fetch two.

## What Was Built (TS-2 and TS-3, 2026-12-04)

Same branch, `5e56d844` and `50af6d59`. Tests first each time, red before the change.

- **TS-2.** `src-tauri/tauri.nautilus-arm64-update.conf.json` is an overlay that changes one thing, the updater endpoint, to
  `https://updates.mirrormind.sh/nautilus/macos-arm64/{{current_version}}/latest.json`. `scripts/self_update_preflight.mjs` takes
  the build kind (`--kind`, `user` by default, `arm64`) as an explicit value: the arm64 build must poll that lane and carry no
  `{{target}}`; every other build keeps `{{target}}` and may not poll the arm64 lane; an unknown kind throws. The merged arm64
  configuration keeps the user channel's public key, and the user channel's own check passes as before.
- **TS-3.** In `scripts/private_update_publish.mjs` the architecture (`x64` default, `arm64`) gives the lanes, the archive name
  (`..._<version>_arm64.app.tar.gz` for arm64, the old name for x64) and the manifest's URL. A plan refuses a lane that is not the
  architecture's own. `assertArchiveArchitecture` unpacks the archive in a throwaway folder and reads the Mach-O header of every
  executable under `Contents/MacOS`, running none, and staging an arm64 publication stops before writing anything when the
  archive is not arm64. An arm64 publication stages no DMG, because its alias would overwrite the x64 one, and its plan carries
  no download address. `verifyPublishedLane` in `scripts/release_deploy.mjs` checks each manifest of a lane for version,
  signature and the archive it names. `--plan` prints a plan from the command line and writes nothing.
- **The x64 route is unchanged**, and a test says so: the x64 plan and manifest are compared with the literal values the code
  produced before this story, by default and when `x64` is named.

**Run.** The whole suite in a clean environment on the branch: 3689 passed, 12 skipped, and 4 failed in
`cv010Phase5Rollback.test.mjs`, which fail the same way on `origin/main`: the minimal PATH of the clean environment does not reach
`lsof` (`/usr/sbin`). With `/usr/sbin` and `/sbin` on the PATH the file passes, 9 of 9. Worth fixing in the setup guide or the
test, which is not this story's work.

**What this does not show.** The overlay has never been used to build an app, and no app has polled `macos-arm64`: DS-002 builds
with it and DS-004 proves the update on a real Apple Silicon Mac. Nothing was published and nothing was written on the host.
The architecture of the archive is read from `Contents/MacOS`; the embedded Node runtime lives elsewhere in the bundle and is
checked by `scripts/verify_macos_bundle.sh`, not here.

## Dry-run Plans for US-1

From the branch worktree, nothing is written:

```bash
node scripts/private_update_publish.mjs --plan --version 0.4.0-alpha.36 --current-version 0.4.0-alpha.35
node scripts/private_update_publish.mjs --plan --version 0.4.0-alpha.36 --current-version 0.4.0-alpha.35 --architecture arm64
```

The first lists `darwin/` and `darwin-x86_64/` and the old archive name; the second lists only `macos-arm64/` and the `_arm64`
archive, with no download address. No path is in both.

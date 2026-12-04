[< CV-018](../index.md)

# CV-018.DS-003 - The arm64 Publication Route

**Status:** ✅ Done. Accepted by the Navigator on 2026-12-04 ("aceito a DS-003") after reading the plan and a confirmation; the code is on the branch `cv-018-nautilus-on-apple-silicon` and enters `main` when the Navigator says so. See the [plan](plan.md) and the [test guide](test-guide.md).

## Outcome

A second release route, run on the publisher's machine after the macOS x64 route, takes the bundle the arm64 workflow built from a tag, verifies it, signs the updater archive with the key that never leaves that machine, and publishes it: the GitHub release assets, the manifests of the `macos-arm64` lane, a download of its own, and the evidence. Every published URL is verified, and the x64 and Windows publications are left exactly as they are. The route is built and tested with fakes; nothing is published to the real host by this story.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-003.TS-1](cv-018-ds-003-ts-1-the-arm64-names-lanes-and-download/index.md) | The arm64 Names, Lanes and Download | Technical Story | The arm64 download alias, its manifest, its checksums, its GitHub asset names and the lanes to write are one source, and none of them can collide with an x64 or Windows name | ✅ Done |
| [CV-018.DS-003.TS-2](cv-018-ds-003-ts-2-verify-what-the-host-serves/index.md) | Verify What the Host Serves | Technical Story | After publishing, every arm64 manifest, the download alias and the bytes behind them are fetched and compared with what was confirmed | ✅ Done |
| [CV-018.DS-003.TS-3](cv-018-ds-003-ts-3-the-route-prepare-and-publish/index.md) | The Route: Prepare and Publish | Technical Story | `plan`, `prepare`, `publish --yes` and `reset` fetch the CI bundle, verify it, sign it, stage it and publish it in stages that can be resumed, only after confirmation | ✅ Done |
| [CV-018.DS-003.TS-4](cv-018-ds-003-ts-4-the-arm64-release-guide/index.md) | The arm64 Release Guide | Technical Story | A guide says how the route is run, what it publishes and what it does not, beside the Windows one | ✅ Done |
| [CV-018.DS-003.US-1](cv-018-ds-003-us-1-read-the-plan-and-the-confirmation/index.md) | Read the Plan and the Confirmation | User Story | The Navigator reads the dry-run plan and the confirmation the route would ask for, and sees that x64 and Windows are not in it | 🟡 Candidate |

## Done Condition

The route's tests pass with fakes, a dry-run plan and a confirmation are accepted by the Navigator, and no real publication was made. The first real publication is a release (DS-004; the Navigator dropped the rehearsal on 2026-12-04).

## What Was Built (2026-12-04)

Same branch, `cv-018-nautilus-on-apple-silicon`. Tests first for TS-1 (red, then green), TS-2 (red, then green) and TS-3 (red, then green
with a fake world); TS-4's guide came with its test. All in `scripts/macos_arm64_release.mjs`, as decision 1 said, plus
`macosArm64DownloadAlias` in `scripts/release_line.mjs` and an optional confirmed signature in `verifyPublishedLane`.

- **TS-1** (`ec9cf4b9`): the arm64 download `nautilus-latest-arm64.dmg`, its manifest `latest-arm64.json`, `SHA256SUMS-macos-arm64.txt`
  and the GitHub asset names, with a test that none is shared with the x64 or Windows names; the lanes, the retained versions
  (releases that carry an arm64 DMG, then this one), the staging and the copy commands (files first, manifests last, only what was staged).
- **TS-2** (`6350e673`): `verifyPublishedMacosArm64` fetches the arm64 lane, the archive, the download, its manifest and its checksums and
  compares each with what was confirmed, and fetches nothing of x64.
- **TS-3** (`ae820761`): `plan`, `prepare`, `publish [--yes]` and `reset`, with the outside world (git, gh, the signer, the host, the clock) as
  dependencies. The fake-world tests cover: a missing tag, no successful run, a bundle of another revision or with an x64 app, a signature that
  does not verify (nothing staged), the confirmation's exact keys (no key), a dry run, a tampered staged archive, the order of the steps, a verification
  that fails before the evidence, and a resume that repeats nothing. The updater key is read in one function, the signer.
- **TS-4** (`ae820761`): `docs/release/macos-arm64-release.md`, linked from `docs/release/versioned-macos-release.md`.

**Run.** The whole suite in a clean environment (`/usr/sbin` on the PATH): 439 files, 3750 passed, 12 skipped, 0 failed.

**What this does not show.** The route never touched the real key, the host or a release: every test uses fakes. `prepare` and `publish --yes` have not
run for real; the real signer call (`tauri signer sign`, copied from the Windows route), `gh run download`, `gh release upload` and the `ssh`/`scp` commands are
exactly as the other routes use them but are not exercised against the real thing until the first arm64 release (DS-004, where `prepare` is run for real first). The `plan` command did run for real
against this repository (it reads tags and GitHub releases, and writes nothing).

## For US-1: the Plan and a Confirmation

The plan, run against this repository (`node scripts/macos_arm64_release.mjs plan --version 0.4.0-alpha.34`):

```text
Nautilus macOS arm64 release plan (dry run: nothing is written or published)
Version: 0.4.0-alpha.34
Tag: v0.4.0-alpha.34, which the macOS x64 route must have published first
Archive: Nautilus for Mirror_0.4.0-alpha.34_arm64.app.tar.gz, DMG: Nautilus for Mirror_0.4.0-alpha.34_arm64.dmg, built by macos-arm64-release.yml on the tag
Publication base URL (derived from the application updater endpoint): https://updates.mirrormind.sh/nautilus
Retained arm64 versions (releases that carry an arm64 DMG, then this one): 0.4.0-alpha.34
Manifest paths: macos-arm64/0.4.0-alpha.34/latest.json
Stable arm64 download: https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest-arm64.dmg
Route: prepare (fetch the bundle, verify it against the tag, sign here, check the signature, stage) then one confirmation, then publish --yes (GitHub release assets, the host, blocking verification, evidence).
```

A confirmation, rendered from illustrative values (the run URL, digests and commit are made up; the shape is what the route prints):

```text
Nautilus macOS arm64 release: PREPARED, one confirmation required
Version: 0.4.0-alpha.34
Tag: v0.4.0-alpha.34 at aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
Built by: https://github.com/…/actions/runs/FAKE
Archive: Nautilus for Mirror_0.4.0-alpha.34_arm64.app.tar.gz  sha256=1111111111111111111111111111111111111111111111111111111111111111  52573313 bytes
DMG: Nautilus for Mirror_0.4.0-alpha.34_arm64.dmg  sha256=2222222222222222222222222222222222222222222222222222222222222222  64052386 bytes
Updater signature: made here, verified against the application's public key FB7517E14B8B586C
Publication base URL (derived from the application updater endpoint): https://updates.mirrormind.sh/nautilus
Manifest paths: macos-arm64/0.4.0-alpha.34/latest.json
Evidence will be committed on branch release/v0.4.0-alpha.34, from bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb, and pushed
On confirmation, without further questions:
  - add Nautilus.for.Mirror_0.4.0-alpha.34_arm64.dmg and SHA256SUMS-macos-arm64.txt to the GitHub release v0.4.0-alpha.34
  - publish the arm64 archive, its signature, the DMG, the stable arm64 download with its checksums and the manifests of macos-arm64 to https://updates.mirrormind.sh/nautilus, the manifests last
  - verify every polled arm64 manifest URL and the served archive and DMG bytes (blocking)
  - emit and commit publication evidence
```

Neither names a `darwin` or `windows` lane, `nautilus-latest.dmg` or the Windows download.

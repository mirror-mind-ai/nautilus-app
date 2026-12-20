# Versioned macOS Release Candidate

This is the manual release-candidate route for Mirror Desktop. It creates a reviewable release identity before any publication, signing, notarization or self-update authority exists. The publisher identity and secret-custody boundary for a future signed release is defined in [macOS Publisher and Credential Custody](macos-publisher-and-credential-custody.md).

## Authority

The canonical version must match in all source coordinates:

```text
package.json
src-tauri/tauri.conf.json
src-tauri/Cargo.toml
```

The Git tag for version `X.Y.Z` is exactly:

```text
vX.Y.Z
```

A release candidate starts only from a clean authorized revision. The tag is the immutable source authority for the produced artifact, checksum, provenance receipt and release notes.

## Inspect the candidate

```bash
npm run release:candidate
npm run release:candidate -- --json \
  --artifact 'Mirror Desktop_X.Y.Z_x64.dmg' \
  --architecture x64 \
  --sha256 '<sha256>'
```

The inspection is read-only. It does not create a tag, build an artifact, publish a release, push, sign, notarize or mutate remote state.

## The manual, before a release

The manual in `docs/manual/` is carried by the build, so the release carries the manual of its own tag. This step is by hand, once per
release, before `prepare`; it blocks nothing, and what it finds is read by the Navigator.

```bash
npm run manual:covers
PI="$HOME/Library/Application Support/ai.mirrormind.nautilus.dev/pi/pi-<version>/node_modules/@earendil-works/pi-coding-agent/dist/cli.js"
NODE="$PWD/.mirror-host/runtime/darwin-x64/node/bin/node"
"$NODE" scripts/manual_questions_run.mjs --pi-cli "$PI" --node "$NODE"
"$NODE" scripts/manual_questions_judge.mjs --run <the run's .json> --pi-cli "$PI" --node "$NODE"
```

- **`npm run manual:covers`** lists the pages whose `covers:` files the release changed while no page that covers them changed. It names
  pages to look at; a page that is right and unchanged is fine, and `src-tauri/src/main.rs` always names two.
- **The thirty-one questions** are asked of the dev build's Pi, one conversation each, with the staged manual and no `MIRROR_*`, `DB_PATH`
  or `PI_*` variable of the person's; the login is the only thing taken from `HOME`. A run takes about five minutes.
- **A failure is the manual's.** Q31 is the control: the agent must say the manual does not cover a function the app does not have. Read
  every review that names an invented fact; a review that asks for a Change Request number, a file name or a detail the person need not
  read is the judge's habit and not a defect. The same invented fact in two runs is a page to correct before the release.
- **`release:deploy prepare` lists on its own** the Change Requests the release note names that have no Manual line, from CR396 on, in the
  confirmation. It stops nothing.

## Build and verify

The user-channel build is updater-enabled and signed. It overlays `src-tauri/tauri.alpha-update.conf.json` and requires the trusted updater key at `$HOME/.mirror-desktop-updater/alpha/updater.key` or the path named by `MIRROR_DESKTOP_UPDATER_SIGNING_KEY`; it has no unsigned fallback.

Run the ordinary gates from a clean checkout:

```bash
npm ci
npm test
npm run build
(
  cd src-tauri
  cargo test
  cargo check --locked
)
uv run python -m unittest discover -s scripts/tests -p 'test_*.py'
npm run tauri:build:user -- -- --locked
```

Verify the bundle identity and selected artifact checksum:

```bash
/usr/libexec/PlistBuddy -c 'Print :CFBundleName' \
  'src-tauri/target/release/bundle/macos/Mirror Desktop.app/Contents/Info.plist'
/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' \
  'src-tauri/target/release/bundle/macos/Mirror Desktop.app/Contents/Info.plist'
file 'src-tauri/target/release/bundle/macos/Mirror Desktop.app/Contents/MacOS/mirror-desktop'
shasum -a 256 'src-tauri/target/release/bundle/dmg/Mirror Desktop_X.Y.Z_<architecture>.dmg'
```

Expected identity:

```text
Bundle name: Mirror Desktop
Bundle identifier: ai.mirrormind.desktop
```

## Provenance receipt

A release candidate receipt records only bounded facts:

```text
product
version
tag
source revision
artifact filename
architecture
SHA-256
build-host architecture and bounded macOS version
gate statuses
release notes path
promotion decision: pending | promoted | rejected
rollback target, when known
```

Do not record credentials, private paths, Mirror user slugs, Journey names, prompts, responses, database contents, identity documents, channel URLs or personal delivery details.

## Promotion and rollback

Promotion is a separate maintainer decision after candidate validation. A promoted candidate may be attached to an immutable release record or private distribution location chosen for that release capability. Rejection preserves the provenance receipt with the reason and does not reuse the tag for different bytes.

Rollback means pointing consumers to an earlier trusted version and checksum. It does not delete Mirror homes, application data, Nautilus Harness state or local conversations.

## Boundaries

This process does not implement in-app update discovery, automatic installation, public access widening, app-store distribution, Windows or Linux packaging. Signing and notarization remain explicit future decisions unless separately added to the release plan. When they are authorized, follow [macOS Publisher and Credential Custody](macos-publisher-and-credential-custody.md); updater signing does not replace Apple application signing or notarization.

## The Apple Silicon build

The route above publishes the Intel build. The native Apple Silicon build is a third route, run after the Intel route and the Windows route, by the same word: the Navigator's "publique a alpha.N" covers the release as a whole, and the arm64 route is its last step. Its guide is [macOS arm64 Release](macos-arm64-release.md).

```bash
npm run release:macos-arm64 -- plan        # reads tags and releases, writes nothing
npm run release:macos-arm64 -- prepare     # fetch, verify, sign locally, stage; writes nothing to the host or GitHub
npm run release:macos-arm64 -- publish --yes
```

- It needs the tag (the Intel route made it) and a successful run of `macos-arm64-release.yml` on the tag's revision.
- `prepare` writes nothing to the host or to GitHub and may be run before the word; its confirmation is what the Navigator reads.
- `publish --yes` is a release act: only on the word, and from a dedicated worktree, as the other routes, because it commits and pushes the evidence from where it runs.
- A failure on arm64 neither blocks nor half-publishes the Intel or the Windows release; it is repaired and the route run again.

# macOS arm64 Release

The native Apple Silicon build of Nautilus for Mirror, published beside the Intel one. It is a second route, run after
`release:deploy publish` has published the macOS x64 release, as the [Windows route](windows-release.md) is, and for the same
reasons: the bundle can only be built once the tag exists, on an arm64 runner, and an arm64 failure must neither block an Intel
release nor leave one half published. It is CV-018 ([the capability](../project/roadmap/cv-018-nautilus-on-apple-silicon/index.md)).

## What is published

| What | Where |
|------|-------|
| The updater archive, `Nautilus for Mirror_<version>_arm64.app.tar.gz`, and its signature | `<base>/artifacts/` |
| The DMG, `Nautilus for Mirror_<version>_arm64.dmg` | `<base>/artifacts/` |
| The stable download, `nautilus-latest-arm64.dmg`, with `latest-arm64.json` and `SHA256SUMS-macos-arm64.txt` | `<base>/downloads/macos/` |
| The manifests an arm64 app polls | `<base>/macos-arm64/<current version>/latest.json` |
| The DMG and the checksums, as release assets | the GitHub release of the tag |

`<base>` is `https://updates.mirrormind.sh/nautilus`. Every name carries the architecture: the Intel download
(`nautilus-latest.dmg`, `latest.json`) is read by the site and the Windows ones by `get.ps1`, and this route writes none of them.

## Who is offered the update

An arm64 app is built with its own update configuration (`src-tauri/tauri.nautilus-arm64-update.conf.json`) that points at the
lane `macos-arm64`, which holds only arm64 manifests. The updater checks an archive's signature and not its architecture, so the
lane is what keeps an Intel archive from an arm64 app, and the route checks the archive's executables before it signs. The
Intel and Windows apps keep polling the shared lane. An installed Intel app does not become arm64 on its own: whoever wants the
native build downloads it once. The first arm64 release has no voice component (CR326).

## The updater key stays on the publisher's machine

The workflow `macos-arm64-release.yml` holds no secret and builds without the updater signature. The route signs the archive here,
with the key the other routes use, and checks the signature against the application's public key before anything is staged. The key
is read by one function and appears in no state file, confirmation or evidence.

## The route

Run it from a dedicated worktree on the release branch, never from the shared checkout: `publish` commits and pushes the evidence from
wherever it runs, and the confirmation prints the branch and commit it would push.

```bash
node scripts/macos_arm64_release.mjs plan                 # dry run; reads tags and releases, writes nothing
node scripts/macos_arm64_release.mjs prepare              # fetch, verify, sign, stage, one confirmation
node scripts/macos_arm64_release.mjs publish              # shows the confirmation, does nothing
node scripts/macos_arm64_release.mjs publish --yes        # GitHub assets, the host, verification, evidence
node scripts/macos_arm64_release.mjs reset                # forget the prepared state for this version
```

1. **The tag and its run.** The tag must exist (the x64 route made it). The workflow runs on the tag; if it did not, start it with
   `gh workflow run macos-arm64-release.yml --ref <tag>`. Before building, the workflow checks that `macos.yml` was green for the
   tag's revision. The tag points at the version-bump commit, not at the head of the release branch (the evidence commits
   come after it), so a `macos.yml` run dispatched on the branch head does not count. Dispatch it on the tag
   (`gh workflow run macos.yml --ref <tag>`), and when it is green re-run the failed arm64 run (`gh run rerun <id>`).
2. **`prepare`** finds the successful run of the tag's revision, downloads its artifact, and checks it: the descriptor against the
   tag and revision, the digests, the archive's shape and the architecture of its executables.
3. **Signing and staging.** The archive is signed, the signature is verified, and the publication is staged under `.tmp/`.
4. **`publish --yes`** adds the assets to the GitHub release, copies the archive, the DMG and the download to the host, writes the
   manifests last, then fetches every URL it touched and compares the bytes and the signature with what was confirmed. A failed
   verification stops the route before the evidence. Run it again and it resumes, repeating nothing that was done.
5. **The evidence** is `docs/update/<slug>-macos-arm64-publication-<date>.md`, committed and pushed.

## Retained versions

Manifests are written for each arm64 version an installed app can be on: the releases of the line that carried an arm64 DMG, and
the one being published. The first arm64 release has a single lane file.

## Who is told

While the first arm64 releases are settling with the one tester who has an Apple Silicon Mac, the arm64 build is not offered by the site and no release note announces it as a download: the stable arm64 download exists at its address, which no page links. The Navigator opens it to others, by the site's pages (another Journey), when the tester has used it through an update to a later release. The way back for the tester is the Intel download, which keeps his data.

## Not covered here

Notarization and a Developer ID (CV-009), the voice component (CR326), a hint in the Intel app that a native build exists, and the
pages of the site. The first real publication follows the rehearsal on a real Apple Silicon Mac (CV-018.DS-004).

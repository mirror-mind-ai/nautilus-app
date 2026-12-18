[< Story](index.md)

# Plan - CV-016.DS-005 Linux Updates and a Release Route

**Status:** approved by the Navigator on 2026-12-06 with the six decisions as proposed: 1 the bare AppImage, 2 a local rehearsal, 3 a third route, 4 the stable name and the Preview status as proposed and no `get.sh`, 5 the text for the site as proposed, 6 the same updater key. RS032 (now part of RS030) was opened the same day with one CR per story (CR352 to CR356).

## Pull

DS-004 made an AppImage and a workflow that builds it without the updater key. What is missing is the other half of "self update included": signing that file on the publisher's machine, putting it where an installed copy looks, and showing on the bench that a copy replaces itself and comes back with its work. The route should be the Windows one with the Linux names, not a new design.

## Prepare

**What was read on 2026-12-06 in the code and in the updater's source, so the plan does not guess.**

| Fact | Where |
|------|-------|
| On Linux the updater asks for `{{target}}` = `linux` and `{{arch}}` = `x86_64`; our endpoint is `https://updates.mirrormind.sh/nautilus/{{target}}/{{current_version}}/latest.json`, so an installed AppImage polls `linux/<its version>/latest.json`, and `linux-x86_64/...` is the architecture-qualified path published as it is for macOS and Windows | `tauri-plugin-updater-2.11.0/src/updater.rs` (`updater_os`, `updater_arch`); `src-tauri/tauri.nautilus-update.conf.json` |
| The plugin accepts the **bare AppImage** as the downloaded bytes, and also a `.tar.gz` that holds one; a bare file is written over the running AppImage's path after the old one is moved to a temporary folder on the same mount, and moved back if the write fails | `updater.rs`, `install_appimage` |
| Which file is replaced: the plugin passes the `APPIMAGE` variable as the executable path, so in the mounted mode it is the AppImage file and not the file inside the mount. The bench showed `APPIMAGE` set in the mounted mode and in `--appimage-extract-and-run` (CR350) | `tauri-plugin-updater-2.11.0/src/lib.rs`, `updater_builder`; CR350 |
| After the update `relaunch()` (the app's own `selfUpdateStorage.ts`) restarts the **AppImage's path** when `APPIMAGE` is set, not the mounted binary | `tauri-2.11.5/src/process.rs`, `current_binary`, `restart` |
| An update is verified against the public key in the updater config before it is installed; the key is the one macOS and Windows use, and the private half stays on the publisher's machine | `tauri.nautilus-update.conf.json`; `docs/release/windows-release.md` |
| The Windows route has a descriptor check, a signature check "the way the application will", stages that resume, one confirmation, a blocking verification of every polled URL, and a publication evidence file | `scripts/windows_release.mjs`, `docs/release/windows-release.md` |
| `describe` for the AppImage already exists and binds the file to the tag, the revision and its digest | `scripts/linux_release.mjs` (DS-004) |
| A local self-update rehearsal has been done before, with a test config of a throwaway key and an endpoint of its own | `docs/update/local-self-update-rehearsal-2026-09-07.md`, `src-tauri/tauri.self-update.test.conf.json` |
| `config/runtime-compatibility.json` holds only `minimumMacOS`; the self-update preflight requires the macOS targets `darwin` and `darwin-x86_64` and is the macOS route's | `config/runtime-compatibility.json`, `scripts/self_update_preflight.mjs` |

**What is not known and the plan measures:** whether an AppImage on the bench actually replaces itself and restarts as the new version; what a person sees when the replacement cannot happen; whether the Mirror host's child processes of the old mount leave nothing behind; and whether the update works from the `--appimage-extract-and-run` mode.

## The Decisions

These are the Navigator's. Each has a recommendation and what would change it.

### 1. What the updater downloads

**Recommendation: the bare, signed `.AppImage`**, as the Windows route publishes the bare installer. The plugin accepts it, the unsigned CI build makes no archive, and one file keeps the signature, the descriptor and the stable download about the same bytes. **What would change it:** the bench showing that the plugin's gz branch is needed (for instance a size limit), which the plan does not expect.

### 2. Rehearsal first, real publication after

**Recommendation: prove the update on the bench against a local server with a throwaway key and a rehearsal build, never the real key and never `updates.mirrormind.sh`.** The real endpoint and key are baked into the user-channel build, so the proof needs a build with its own, as the 2026-09-07 rehearsal had. The first real Linux publication then happens at a release the Navigator orders, with the route he has seen work. **What would change it:** if he prefers a real prerelease as the first proof, the route runs once on `updates.mirrormind.sh` and a second release proves the update; that costs two published releases and an irreversible public step for a test.

### 3. Where Linux sits in a release

**Recommendation: a third route after macOS and Windows**, with its own confirmation and its own workflow, so a Linux failure neither blocks a release of the other two nor leaves one half published. `npm run release:linux -- plan | prepare | publish --yes`. The first release carries it only if the Navigator says so.

### 4. What a person downloads, and how it is named

**Recommendation:** the stable address `downloads/linux/nautilus-latest-amd64.AppImage` beside a `SHA256SUMS` and a `latest.json`, on the update host as for Windows, and the same file attached to the GitHub release. **Open and his:** the status wording (a "Preview", named as such in the app and on the site, as the plan of DS-004 proposed), and whether a one-line `get.sh` like `get.ps1` is wanted; the plan does not include one, because a person who runs an AppImage downloads it and marks it executable, and a script can come after the first release shows what people do.

### 5. What the release notes and the page must say

**Recommendation:** the one requirement measured in CR350 (a setuid `fusermount`, the `fuse3` package, which Mint 22 has), `--appimage-extract-and-run` as the alternative, and that updates replace the file in the folder where it lives, so that folder must be writable. The site's pages belong to another Journey; this delivery hands the text over and does not edit the site.

### 6. The updater key

**Recommendation: the same key as the other two routes**, on the same publisher's machine, as the public key in the shared updater config already says. A separate Linux key would mean a different public key in the Linux build only, which the config does not support today.

## Stories

| Story | Type | Outcome | Needs |
|-------|------|---------|-------|
| TS-1 The pure parts of the Linux route | Technical | In `linux_release.mjs`, tested on the Mac: the AppImage's name and address, the manifest for `linux` and `linux-x86_64` with the fields the Windows one has, the checksums line, the stable download address, and `verifyLinuxAppImageDescriptor` (version, tag, revision, identifier, name, digest, size), refusing a file that is not the one the tag built | none |
| TS-2 The route's stages | Technical | `plan`, `prepare` and `publish --yes` as the Windows route has them (find the run of the tag's revision, download the artifact, check the descriptor, sign, check the signature against the config's public key, stage, confirm; upload, manifests last, verify blocking, evidence), `release:linux` in `package.json`, and a test that runs the stages against a local server, as `windowsRelease.test.mjs` does | TS-1 |
| US-1 The AppImage updates itself on the bench | User | A rehearsal build of version N+1 is signed with a throwaway key and served by a local server; an installed rehearsal build of N, started from its AppImage, is offered the update, installs it, restarts, shows N+1, and has its Mirror, its Journeys and its conversation | TS-1 |
| US-2 What a person meets when the update cannot happen | User | The refusals are seen on the bench and what the app says is written down: a signature made by another key, an AppImage in a folder the person cannot write, and an interrupted download; in each, the old AppImage is still there and still starts | US-1 |
| TS-3 The Linux floor and the release guide | Technical | `docs/release/linux-release.md` as `windows-release.md` is for Windows; the floor the AppImage keeps (glibc of the Ubuntu 22.04 build, WebKitGTK 4.1) recorded in `config/runtime-compatibility.json` or beside it, with a test that the build base and the recorded floor agree, after reading what consumes the file | TS-2 |

## Order

TS-1, TS-2, US-1, US-2, TS-3. The route's parts come first because they run on the Mac with fixtures; the bench proof of the update needs only TS-1's signing and the rehearsal build; the guide is written last, from what was done. One CR per story, in a new stream, on the branch `cv-016-nautilus-on-linux` re-cut from `main` after the merge of DS-004 (done, `0fc52475`).

## What the Bench Has to Prove

- **P1** An installed rehearsal AppImage is offered the next version by a local server, downloads it, verifies the signature and replaces the file **in place** (same path, new SHA-256), and the file is still executable.
- **P2** The app restarts **from the new file** (`ps` shows a new mount and the version shown is N+1), not from the old mount, and leaves no process of the old one.
- **P3** The Mirror, the Journeys, the conversation and the draft are there after the update, under the same `HOME`.
- **P4** An update signed by another key is refused, the old AppImage is intact and starts, and the message tells the person why.
- **P5** An AppImage in a folder the person cannot write fails with a message a person can act on, and the old file is intact.
- **P6** The update works from `--appimage-extract-and-run`, or the document says it does not.
- **P7** The route's stages run end to end against fixtures on the Mac, including the refusals (a descriptor of another tag, a signature of another key).

## Risks

- **No Linux installation exists to update.** The first real update can only be proven by two real releases; the rehearsal is the stand-in, and the plan says so. The first field proof is the second Linux release.
- **The workflow has not run on GitHub.** The route's `prepare` needs its artifact; until the Navigator authorizes a tag push or a manual run, `prepare` is proven on fixtures only.
- **A rehearsal build is a different binary** (another endpoint and key). What it proves is the mechanism, not the shipped build's configuration; a test pins that the two differ only in the updater's endpoint and key.
- **The old mount outlives the replaced file** until the old process exits. A child of the old app still running from it would keep the mount busy; P2 looks for it.
- **A writable folder is a condition of the person's, not ours.** An AppImage in `/opt` or a read-only mount cannot update itself; the app can only say so (US-2).
- **The shared `main` and the release scripts are written for two platforms.** The Linux route must not change the macOS or Windows route's behavior; their tests stay green on the merged result.
- **The disk on the bench** is 8.8 GB free; a rehearsal needs two builds of 15 minutes each and two AppImages. The Navigator checks `df -h` before US-1.

## Not Done

Nothing was built when the plan was approved.

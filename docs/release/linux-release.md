# Linux Release

This is how a tagged release reaches Linux: the AppImage a person downloads, and the update an installed AppImage finds. It runs after the macOS route (`npm run release:deploy`) and, when there is one, the Windows route, as a third route with its own confirmation. It follows the [Windows release guide](windows-release.md) step by step, with the Linux names.

**Status: Preview.** One architecture (x86_64), one artifact (the AppImage), proven on one Linux Mint 22 machine. The workflow has not yet run on GitHub and nothing has been published through this route; see "Not covered here".

It is a separate route, and not a stage of the first, for the reasons the Windows one is: the AppImage is built on a Linux runner, which can only happen once the tag exists, and a Linux failure must neither block a macOS release nor leave one half published.

## What is published

Under the same base URL the macOS and Windows artifacts use (`https://updates.mirrormind.sh/nautilus`):

| Path | What it is |
|------|------------|
| `artifacts/Nautilus for Mirror_X.Y.Z_amd64.AppImage` and `.sig` | The AppImage and its updater signature. On Linux the AppImage itself is what an update downloads. |
| `linux/<installed version>/latest.json`, `linux-x86_64/<installed version>/latest.json` | The manifest an installed application polls, one per retained version. `{{target}}` is `linux` in the application as built; the architecture-qualified path is published as it is for macOS and Windows. |
| `downloads/linux/nautilus-latest-amd64.AppImage` | The stable address for someone who does not have the application yet. |
| `downloads/linux/SHA256SUMS` | One `sha256sum` line naming that download, to check a hand download. |
| `downloads/linux/latest.json` | Version, SHA-256 and size of that download. |

The AppImage and a `SHA256SUMS` naming it are also added to the GitHub release of the tag. GitHub replaces the spaces of an asset's name with periods, so the AppImage is uploaded already named `Nautilus.for.Mirror_X.Y.Z_amd64.AppImage`, and that is the name its `SHA256SUMS` carries.

## What the AppImage needs from the machine

The floor is recorded in `config/linux-compatibility.json`, beside the macOS one, and a test keeps it equal to what the workflow does.

- **It is built on `ubuntu-22.04`**, so it starts on systems with glibc 2.35 or newer. It needs WebKitGTK 4.1 (`libwebkit2gtk-4.1`). Older bases are not claimed.
- **It needs a setuid `fusermount` on the `PATH`**, which is the `fuse3` package; it does not need `libfuse2`, because the AppImage's runtime carries its own FUSE client. Linux Mint 22 has it. Without it the runtime refuses at once, in the terminal, with exit code 127 and a pointer to read.
- **The alternative for a machine without it is the variable `APPIMAGE_EXTRACT_AND_RUN=1`**, which unpacks the AppImage into `/tmp` (about 3 seconds on a cold start and 406 MB) and runs from there. The option `--appimage-extract-and-run` does not carry over to the restart: the update restarts the AppImage by its path, the variable is inherited by the restarted application and the option is not, so a machine without the helper that was started with the option installs the update and the application does not come back, with no word. Measured on the bench; the restart without the helper was not run with the variable on a second machine.

## Installing

Download `nautilus-latest-amd64.AppImage` from the stable address (or the file of a release), check it against `SHA256SUMS`, mark it executable and run it:

```bash
sha256sum -c SHA256SUMS
chmod +x nautilus-latest-amd64.AppImage
./nautilus-latest-amd64.AppImage
```

Put it in a folder you own: an update replaces the file where it lives, so the folder it lives in must be writable by you. There is no menu entry or icon of its own; an AppImage is run, or added to the desktop's menu by a tool the person already uses.

## The updater key stays on the publisher's machine

The Linux release workflow (`.github/workflows/linux-release.yml`) builds the user channel exactly as it is installed, with the application's updater endpoint and public key, but **without the updater signature** (`npm run tauri:build:user:unsigned -- --bundles appimage`). Its token is read-only and it has no secrets.

The signature is made afterwards, by `tauri signer sign`, with the updater key at `~/.mirror-desktop-updater/alpha/updater.key` (or `MIRROR_DESKTOP_UPDATER_SIGNING_KEY`), on the machine that already holds it, the same key the macOS and Windows routes use. A minisign signature is over the file's bytes, so it does not matter where the file was built. Before anything is published the route verifies the signature the way the application will, against the public key in `src-tauri/tauri.nautilus-update.conf.json`; a signature from another key stops there, naming both keys.

## The route

1. Publish the release as usual: `npm run release:deploy -- publish --yes`. Pushing the tag starts the Linux release workflow, which runs the suites, builds the AppImage, starts it under a virtual display, and keeps it for 30 days with a descriptor (`linux-release.json`: version, tag, revision, size, SHA-256, platform `linux-x86_64`). To start it by hand: `gh workflow run linux-release.yml --ref vX.Y.Z`.
2. When the workflow has finished: `npm run release:linux -- prepare`. It
   - finds the workflow run of the tag's revision, and stops if it is still running or did not succeed;
   - downloads the AppImage and refuses it unless the descriptor names this version, this revision, the user channel's identifier, the platform and exactly the downloaded bytes, naming every difference at once;
   - signs it, then checks the signature against the application's public key;
   - stages everything under `.tmp/linux-release/vX.Y.Z/stage` and prints the single confirmation.
3. After confirming: `npm run release:linux -- publish --yes`. It adds the AppImage to the GitHub release, uploads the AppImage and the stable download, then the manifests (last, so no application is told of an AppImage that is not there yet), and verifies, blocking, that every polled manifest serves this version, the confirmed signature and the AppImage's address, and that the update artifact and the stable download serve the confirmed bytes. It writes `docs/update/vX.Y.Z-linux-publication-<date>.md`, commits and pushes it.

`npm run release:linux -- plan` prints the plan and executes nothing; `npm run release:linux -- reset` discards the prepared state. Each stage is recorded, so a route interrupted halfway resumes where it stopped.

## What an update looks like

The updater downloads the AppImage, verifies its signature, moves the running file aside and writes the new one over it: it replaces the file where it lives, and restarts that path. The application comes back as the new version with its Mirror, its Journeys and its conversations, since an update replaces only the application file.

Measured on the bench, with a rehearsal build (`scripts/linux_update_rehearsal.mjs`) that polls a server of its own and trusts a key made for the rehearsal:

- The update works from the mounted mode and from the extraction mode.
- A signature of another key, a folder the person cannot write and a download cut short are each refused with the AppImage that was there intact and the application open. The first says why in a sentence; the folder says only "Permission denied (os error 13)" after the whole download, and the cut download says only "error decoding response body". These two, and the silent restart above, are CR357, captured.
- During the session that follows an update, the previous mount and its process stay until the application is closed, and an update from the extraction mode leaves the previous extraction (406 MB) in `/tmp`.

## Who is offered the update

Every Linux installation of the user channel of a retained version. Development and evaluation builds do not update.

## Before a release

| Layer | What | Where |
|---|---|---|
| Tests | `linuxRelease`, `linuxReleaseRoute`, `linuxReleaseWorkflow`, `linuxUpdateRehearsal` and `linuxFloorAndGuide`: the names, the manifests, every refusal of the route against fixtures, the workflow's shape and this guide | every push, on every platform's suite |
| Build check | the workflow starts the AppImage it built under a virtual display, after listing the Mirror host inside it | the tag |
| End to end | the rehearsal: two builds, a server and a key of its own, an update on a Linux machine from the mounted mode and from the extraction mode | the bench, before the first publication and when the updater or the bundle changes |

## Not covered here

- **The first release on GitHub.** The workflow has been run step by step on the bench and not on a GitHub runner; the build libraries on Ubuntu 22.04, the virtual display there and the mount of an AppImage on the runner are unmeasured.
- **The real update host.** The route's stages are proven against fixtures and a folder; the real `gh`, the real host and a real workflow artifact have not been used.
- **Wayland**, **ARM64**, other distributions (Ubuntu desktops, minimal installs, Fedora), a double click on a machine without the mount helper, the first start after boot.
- **Code signing.** The updater signature is what lets an installed application trust an update; there is no other signature on a Linux download.
- **Voice and media.** The web view reports `GStreamer element appsink not found` at every start of the AppImage; whether voice works is Voice on Linux's to measure.
- **A power cut after the replacement began**, a full disk during the write, and a download over a connection that changes.

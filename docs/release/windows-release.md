# Windows Release

This is how a tagged release reaches Windows: the installer a person downloads, and the update an installed application finds. It runs after the macOS route (`npm run release:deploy`) has published the tag, as a second route with its own confirmation.

It follows the model of the [Mirror Mind installer](https://github.com/mirror-mind-ai/mirror-installer) (its `installer/DECISIONS.md` and `installer/TESTING.md`), which already answered these questions for Windows:

| The Mirror installer | Here |
|---|---|
| Per user, no administrator password | The NSIS installer installs for the current user. |
| On a tag, CI builds and checks; it does not publish. A person publishes. | `windows-release.yml` builds with a read-only token; `release:windows` is run and confirmed by the publisher. |
| `SHA256SUMS` beside the `.exe` | Beside the stable download and on the GitHub release. |
| `irm …/get.ps1 \| iex`: download, check the hash, open; no SmartScreen warning | [`get.ps1`](../../get.ps1), the same script adapted. |
| Not code-signed yet; the hand download says what to click | The same, and the same later decision (SignPath Foundation or Azure Trusted Signing), to be taken once for both. |
| End to end on a clean profile and on `C:\Users\João Çãõ Silva`, before a release | The same two profiles, on two Windows 11 machines: see "Before a release". |

Two things differ, each for a reason. The stable address is on the update host and not GitHub's `releases/latest/download`, because every release of this line is a prerelease and GitHub's "latest" skips prereleases. And there is an updater signature, which the Mirror installer has no use for: Mirror updates itself through npm, while Nautilus is updated by the Tauri updater, which installs only what the key signed.

It is a second route, and not a stage of the first, for two reasons. The installer is built on a Windows runner, which can only happen once the tag exists. And a Windows failure must neither block a macOS release nor leave one half published.

## What is published

Under the same base URL the macOS artifacts use (`https://updates.mirrormind.sh/nautilus`):

| Path | What it is |
|------|------------|
| `artifacts/Nautilus for Mirror_X.Y.Z_x64-setup.exe` and `.sig` | The installer and its updater signature. On Windows the installer itself is what an update downloads. |
| `windows/<installed version>/latest.json`, `windows-x86_64/<installed version>/latest.json` | The manifest an installed application polls, one per retained version. `{{target}}` is `windows` in the application as built; the architecture-qualified path is published as it is for macOS. |
| `downloads/windows/nautilus-latest-setup.exe` | The stable address for someone who does not have the application yet. |
| `downloads/windows/SHA256SUMS` | One `sha256sum` line naming that download. It is what `get.ps1` checks before it runs anything. |
| `downloads/windows/latest.json` | Version, SHA-256 and size of that download. |

The installer and a `SHA256SUMS` naming it are also added to the GitHub release of the tag. GitHub replaces the spaces of an asset's name with periods, so the installer is uploaded already named `Nautilus.for.Mirror_X.Y.Z_x64-setup.exe`, and that is the name its `SHA256SUMS` carries.

## Installing

```powershell
irm https://raw.githubusercontent.com/mirror-mind-ai/nautilus-app/main/get.ps1 | iex
```

`get.ps1` reads `downloads/windows/SHA256SUMS`, refuses to go on unless it is one line naming `nautilus-latest-setup.exe`, downloads that file, deletes it and stops if the hash differs, and otherwise opens the installer. A file PowerShell downloads carries no mark of the web, so SmartScreen does not warn; the hash check takes the place of its reputation check. `NAUTILUS_INSTALLER_URL` points it at another host (a test server), and `NAUTILUS_INSTALLER_DOWNLOAD_ONLY=1` stops after the check and prints the path.

Smart App Control is a different block from SmartScreen: it refuses a program that is not code-signed however it arrived, and has no "run anyway". On 2026-12-01, on a new Windows 11 machine with it on, the browser download installed and the installed program was blocked, and `get.ps1` had the installer itself blocked at `Start-Process`. So the script reads Smart App Control's state first (`VerifiedAndReputablePolicyState` under `HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy`: 0 off, 1 on, 2 evaluating) and, when it is on, says what blocks, where it is turned off and what that means, and downloads nothing. It never changes the setting. `NAUTILUS_INSTALLER_IGNORE_SMART_APP_CONTROL=1` goes on regardless. Only code signing removes the block.

Two decisions are worth writing down. A state that cannot be read counts as off, because the key does not exist on a Windows that has no Smart App Control and the alternative would refuse installs where reading fails; the cost is that a machine where reading fails while the protection is on still ends in the old opaque error. And a state the script does not recognise is treated as one that blocks: a value that is neither 0 nor 2 is not a state this script can vouch for, so it says what it found and leaves the choice, which is the failure this CR came from, made legible instead of silent.

The one-line route is the only one the script can warn about. A person who downloads the `.exe` in a browser gets the warning from this repository's README and from nothing else, which is why it is stated there in plain prose.

The script is served from `main`, so it changes for everyone when `main` changes; what it runs is whatever the last Windows publication verified.

## The updater key stays on the publisher's machine

The Windows release workflow (`.github/workflows/windows-release.yml`) builds the user channel exactly as it is installed, with the application's updater endpoint and public key, but **without the updater signature** (`npm run tauri:build:user:unsigned`). Its token is read-only and it has no secrets.

The signature is made afterwards, by `tauri signer sign`, with the key at `~/.mirror-desktop-updater/alpha/updater.key` (or `MIRROR_DESKTOP_UPDATER_SIGNING_KEY`), on the machine that already holds it. A minisign signature is over the file's bytes, so it does not matter where the file was built.

## The route

1. Publish the release as usual: `npm run release:deploy -- publish --yes`. Pushing the tag starts the Windows release workflow, which runs the Windows suites, builds the installer, installs, launches and uninstalls it, and keeps it for 30 days with a descriptor (`windows-release.json`: version, tag, revision, size, SHA-256).
2. When the workflow has finished: `npm run release:windows -- prepare`. It
   - finds the workflow run of the tag's revision, and stops if it is still running or did not succeed;
   - downloads the installer and refuses it unless the descriptor names this version, this revision, the user channel's identifier and exactly the downloaded bytes;
   - signs it, then checks the signature the way the application will: over these bytes, by the key whose public half is in `src-tauri/tauri.nautilus-update.conf.json`. A signature from any other key stops here, naming both keys;
   - stages everything under `.tmp/windows-release/vX.Y.Z/stage` and prints the single confirmation: the run, the installer's digest, the key, the manifest paths and the actions.
3. After confirming: `npm run release:windows -- publish --yes`. It adds the installer to the GitHub release, uploads the installer and the stable download, then the manifests (last, so no application is told of an installer that is not there yet), and verifies, blocking:
   - every polled manifest serves this version, the confirmed signature and the installer's address;
   - the update artifact and the stable download serve the confirmed bytes;
   - `SHA256SUMS` names the stable download with the confirmed digest.

   It then writes `docs/update/vX.Y.Z-windows-publication-<date>.md`, commits and pushes it.

`npm run release:windows` alone prints the plan and executes nothing. `reset` discards the prepared state. Each stage is recorded, so a route interrupted halfway resumes where it stopped.

If the workflow failed, fix it on `main` and release the fix in the next version; to rebuild the same tag, run the workflow by hand on it (`gh workflow run windows-release.yml --ref vX.Y.Z`).

## What the installer does before writing its files

The application runs the Mirror host, a second host for learning (a minute after launch, then every ten minutes) and the Pi invocations from one file, `mirror-host\node\node.exe`. An update's installer starts as the application exits, and any of those may not have left yet. The installer cannot write a file that is running: in its default mode it stops at "Error opening file for writing" with Abort, Retry and Ignore, and in the silent mode (`/S`, which the updater's `installMode: "quiet"` uses) it skips the file and says nothing, leaving the previous Node under the new application.

So the installer first ends the Node processes whose executable is this install folder's `node.exe`, and only those (`src-tauri/windows/installer-hooks.nsh`, Tauri's `NSIS_HOOK_PREINSTALL`). Three things in it are deliberate:

- The match is on the full path. Another Node on the machine, or another channel's install, is left alone.
- It starts no other program: the processes are walked and ended through the system's own calls (`CreateToolhelp32Snapshot`, `QueryFullProcessImageNameW`, `TerminateProcess`). A PowerShell step did the same in the rehearsal and cost four to eight seconds of every installation on a slow machine. It also has a trap: the installer is a 32-bit process, and a 32-bit PowerShell cannot read the path of a 64-bit process through `Get-Process`, so that form matches nothing and reports nothing.
- Each process is given ten seconds to be gone, and one that cannot be opened (another account's) is passed over.

It runs before the installer's own check for a running application. On an update the application has already exited; an installer run by hand over an open application ends the hosts first and the application after, and the application could start a host in between.

The walk costs two system calls for each process on the machine: about half a second with a few hundred processes, on every installation.

## What an update looks like, and what the application checks after it

The updater runs the new version's installer in the silent mode (`plugins.updater.windows.installMode: "quiet"` in `src-tauri/tauri.nautilus-update.conf.json`, which is NSIS's `/S`): the application closes, nothing is shown, and the application opens again. The mode is read from the version that is updating, so it applies to updates **from** the first release that carries it; an update into that release still shows the progress window.

The silent mode has no way to say that a file could not be written. It skips the file and exits 0. The installer's own step above removes the case that was met in the field, the application's Node still running. For any other program holding `mirror-host\node\node.exe`, the application is the one that tells: the receipt of a Windows runtime (`pin-receipt.json`, written by `scripts/mirror_host_pin.mjs materialize`) records the hash of `node.exe` itself, and `check_bundled_runtime` holds the file to it. When it is another version's, the runtime is refused with "Nautilus was updated, but its Node runtime is from another version. Close Nautilus and install it again.", and the application opens on a screen that says so ("Install Nautilus again", `src/app/InstallationIncomplete.tsx`) and that the Mirror home is not affected. That screen offers nothing else: a refused runtime used to lead to "Create your Mirror", which is the wrong thing to offer someone whose home is fine. The hash is computed once for the file as it is, about a tenth of a second.

Two consequences for whoever builds: a Windows runtime laid out before this is refused by the bundling step until `node scripts/mirror_host_pin.mjs materialize --replace` is run, and a macOS runtime records no such hash, because a bundle may be signed after it is laid out.

## Who is offered the update

Every Windows installation of the user channel of a retained version, including those installed before this route existed: they already poll `windows/<version>/latest.json` and carry the public key. Development and evaluation builds do not update.

## Before a release

Three layers, as in the Mirror installer, from cheapest to most faithful:

| Layer | What | Where |
|---|---|---|
| Tests | `src/tests/windowsRelease.test.mjs`: the route's checks, and `get.ps1` run for real against a local server (the hash check, the refusals, no mark of the web) | every push, on `windows-latest` |
| Build check | the workflow installs the installer it built, launches it, runs it again over a Node of the install folder (which it must end, writing `node.exe`, while another Node is left alone) and uninstalls it | the tag, and every push for the development installer |
| End to end | the installer on a clean profile and on `C:\Users\João Çãõ Silva` (pt-BR): first run, a Mirror home, Pi, a provider, Journeys, turns, uninstall keeping the data; then an update from the previous version through the application's own interface | two Windows 11 machines with those profiles (today, the contributor's lab VMs), before the first publication and when the installer or the updater changes |

## Not covered here

- **Code signing.** The installer is not signed with a Windows certificate, so a browser download shows the unknown-publisher warning. The updater signature is a different thing: it is what lets an installed application trust an update.
- **ARM64.** One architecture, x64.
- **Something else holding the bundled Node.** The installer ends the install folder's own Node processes (see below). A file scanner or any other program holding `mirror-host\node\node.exe` at that moment is not ended: an update leaves the previous file, and the application says so when it differs from the one its receipt records (see below). An installer run by hand, in its default mode, stops at an Abort / Retry / Ignore dialog, and Retry continues once the file is free.
- **Any other file left behind by a silent update.** Only `node.exe` is held to a recorded hash, with `host.mjs`, which already was. Nothing checks the application's own executable or the other files of the bundle.

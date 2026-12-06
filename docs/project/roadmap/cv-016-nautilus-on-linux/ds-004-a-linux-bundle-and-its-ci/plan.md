[< Story](index.md)

# Plan - CV-016.DS-004 A Linux Bundle and Its CI

**Status:** approved by the Navigator on 2026-12-06, as written: the AppImage x86_64 as the artifact, the build on Ubuntu 22.04, the FUSE question measured on the bench before the route is chosen, and the `.deb` as the fallback. The refinement stream [RS031](../../../refinement/rs031-nautilus-on-linux-the-bundle/index.md) was opened the same day with one CR per story (CR347 to CR351; CR346 had been taken by RS016).

## Pull

DS-002 and DS-003 made the app run from source on the bench. What a person can install is still missing, and so is the way an installed copy updates itself, which the bar of the capability asks for ("basic use on Linux, self update included"). DS-004 is the first half: a bundle the updater can replace, built by CI the way the Windows installer is. The choice of artifact blocks it, by the Navigator's word of 2026-12-05, so the plan opens with that choice.

## Prepare

**What was read in the code and in the updater's source on 2026-12-06, so the plan does not guess.**

| Fact | Where |
|------|-------|
| The updater plugin in use (2.11.0) updates three Linux bundle types: AppImage (the file is replaced where it lives, from a `.AppImage.tar.gz`), Deb (`dpkg -i` through `pkexec`, else a graphical sudo prompt) and RPM (`rpm -U` the same way) | `tauri-plugin-updater-2.11.0/src/updater.rs`, `Installer`, `install_appimage`, `install_deb`, `install_rpm` |
| The AppImage update needs the temporary folder on the same mount point as the AppImage, and the AppImage's folder writable by the person; otherwise it fails with `TempDirNotOnSameMountPoint` | same file, `install_appimage` |
| Tauri finds the bundled resources on Linux at `<executable's folder>/../lib/<package name>` for an installed package, and at `$APPDIR/usr/lib/<package name>` inside an AppImage | `tauri-utils-2.9.3/src/platform.rs`, `resource_dir_from` |
| Our shell looks for the runtime at the executable's own folder off macOS, so on Linux it would not find `mirror-host/` in either layout | `src-tauri/src/platform.rs:94`, `bundled_resources_dir`; used once, by `mirror_host_bridge::current_runtime_dir` (`:114`) |
| The runtime is read where it is, never copied into the person's data: the receipts and the installer's inputs are read from the runtime's folder at every start, so a folder that changes per run (an AppImage's mount) is not remembered anywhere found | `pin-receipt.json` and lockfile reads in `anthropic_provider.rs`, `pi_install.rs`, `pi_auth.rs`, `mirror_context.rs`, `pi_toolchain.rs` |
| `tauri.conf.json` has `"targets": "all"`; Windows narrows it with `tauri.windows.conf.json` (`["nsis"]`); the updater's endpoint and public key are in `tauri.nautilus-update.conf.json`, with `createUpdaterArtifacts: true` | `src-tauri/*.json` |
| The Windows release workflow builds the user channel's installer **without** the updater signature (the key never enters CI), runs the suites, installs and launches it, and uploads it with a descriptor that binds it to the tag; the publisher's machine signs and publishes | `.github/workflows/windows-release.yml`, `scripts/windows_release.mjs` |
| The pin's `bundleConfig("linux-x64")` already names `../.mirror-host/bundle/linux-x64/` as `mirror-host/` (DS-002.TS-1) | `scripts/mirror_host_pin.mjs:467` |

**What is not known and the plan measures:** whether Mint 22's stock install can run an AppImage at all (FUSE), how large the AppImage is, what Tauri's bundler needs on the build machine, and whether the updater's AppImage route works on the bench.

## The Decisions

### 1. The artifact

**Recommendation: an x86_64 AppImage as the one Linux artifact of the first release, with Preview status.**

| Option | Updates | Needs from the person | Reaches | Against |
|---|---|---|---|---|
| **AppImage** | In place, by the updater, no root: the file is replaced | FUSE 2 on stock Ubuntu-family systems (below); a writable folder | Any glibc distro at or above the build's | FUSE; no desktop integration of its own (menu entry, icon) unless the person adds one |
| `.deb` | By the updater, through `dpkg -i` with `pkexec` or a graphical sudo: **asks for the person's password** at every update | Root to install and to update | Debian family only (Mint, Ubuntu) | Password on each update; one family; `rpm` for the other would be a second artifact |
| `.rpm` | Same shape as the `.deb` | Root | Fedora family | Not the bench's family; a second artifact |
| Flatpak or Snap | By the store, not by the Tauri updater: a different mechanism and a different route | The store's runtime | Wide | The sandbox: the agent reads and writes the person's folders and runs programs, which a sandbox restricts; the updater we built (a signed manifest at `updates.mirrormind.sh`) would not be the route |
| A tarball of the app | Not supported by the plugin | Unpack by hand | Wide | No update path at all |

Why the AppImage: it is the only option that updates in place without a password and without leaving the manifest route the macOS and Windows releases already use (the signed `latest.json` at `updates.mirrormind.sh`). The `.deb` is a sound second artifact for Debian-family users who prefer an installed package; it is not recommended as the first because every update asks for root. **What would change the recommendation:** if the bench shows the AppImage cannot run on a stock Mint with at most one documented package, or its self-update fails on the bench, the `.deb` becomes the first artifact.

### 2. The FUSE risk

An AppImage mounts itself with FUSE 2 to run. Ubuntu and its derivatives stopped installing `libfuse2` by default from 22.04, so an AppImage may refuse to start on a stock system ("dlopen(): error loading libfuse.so.2"). I have not measured it on this Mint 22; **the bench does** (US-2). The routes, in order of preference:

1. **Say it:** one documented command (`sudo apt install libfuse2t64` on Ubuntu 24.04 bases, `libfuse2` before) in the release's notes and on the download page. A person who installs an AppImage is used to it, and it is the least code.
2. **Run without FUSE:** an AppImage started with `--appimage-extract-and-run` (or `APPIMAGE_EXTRACT_AND_RUN=1`) unpacks into a temporary folder and runs from there, no FUSE needed, at the price of a slower start and disk used per run. Whether the updater still finds the AppImage in that mode (it reads the `APPIMAGE` variable the AppImage's runtime sets) is **not known** and is part of US-2.
3. **Ship a `.deb` beside it** for those systems, which is the fallback above.

The plan does not choose among them before the bench has answered. It chooses to measure, and to write the answer into the release notes.

### 3. Where a packaged app keeps its resources

**Recommendation: the shell asks Tauri where its resources are, and falls back to its own rule only for a build run from source.** Today `bundled_resources_dir` knows macOS (`Contents/Resources`) and returns the executable's folder everywhere else, which is Windows' layout (resources beside the executable) and not Linux's. On Linux the resources are at `<exe>/../lib/<package name>` in an installed package and at `$APPDIR/usr/lib/<package name>` in an AppImage, which Tauri's own resolver already gets right (`resource_dir_from`). The change is a pure function that takes the operating system, the executable and the `APPDIR` variable, so every layout is tested on the Mac, as the platform name was in DS-002.TS-4. In an AppImage the folder is a read-only mount that changes on every run; the code reads the runtime from where it is, never remembers its path (the table above), so a moving mount costs nothing, but the story proves it on the bench with a second run.

### 4. The distro floor and the CI runner

**Recommendation: build on Ubuntu 22.04**, and bench-check on Mint 22 (Ubuntu 24.04's base). An AppImage runs on systems whose glibc is at least the one it was built on, so building on the oldest base the product wants to serve is what keeps it portable: a build on 24.04 would not start on a 22.04 base such as Mint 21. 22.04 carries `webkit2gtk-4.1`; its WebKitGTK is older than the bench's 2.52.6, which is why the frontend's compatibility floor (no lookbehind, no `.at()`, a plain declaration before every `color-mix()`) is already in force and keeps working there. This **changes** the CV's first sketch of the workflow (`ubuntu-24.04`); the sketch was written before the artifact was an AppImage. Mint 21 itself is not on the bench: it is an unmeasured claim and is written as one.

## Stories

| Story | Type | Outcome | Needs |
|-------|------|---------|-------|
| TS-1 The shell finds its resources on Linux | Technical | A pure function takes the operating system, the executable and `APPDIR`, and names `<exe>/../lib/<name>`, `$APPDIR/usr/lib/<name>`, `Contents/Resources` or the executable's folder; `bundled_resources_dir` uses it; every layout is tested on the Mac | none |
| TS-2 The bundle config names the AppImage | Technical | `tauri.linux.conf.json` narrows the targets to the AppImage and a test pins it beside the Windows one; `prepareBundledBuild` stages `linux-x64`, and the user-channel build with the updater's endpoint produces the updater artifacts | TS-1 |
| US-1 Build the AppImage and run it on the bench | User | On the bench the AppImage is built, its size is measured, it starts from a folder outside the repository, makes a Mirror, installs Pi, connects a provider and answers a turn: the bundled runtime is found | TS-1, TS-2 |
| US-2 Know what the AppImage needs from the machine | User | On a stock Mint the AppImage's first start is observed with and without `libfuse2`, and with `--appimage-extract-and-run`; the exact message and the one documented command are written; the start time of each mode is measured | US-1 |
| TS-3 A workflow builds the Linux release on a runner | Technical | `linux-release.yml` on `ubuntu-22.04` runs the suites, lays out the `linux-x64` runtime, builds the user channel's AppImage without the updater signature (the key never enters CI), starts it headless under a virtual display, and uploads it with a descriptor that binds it to the tag, as the Windows workflow does; a test pins the workflow's shape | US-1 |

DS-005 carries what happens after the artifact exists: signing it on the publisher's machine, the manifest for `linux-x86_64`, the update route and the self update on the bench.

## Order

TS-1, TS-2, US-1, US-2, TS-3. US-1 is the first build on the bench; US-2 needs its AppImage; the workflow is written last because everything it does has been done by hand on the bench first. One CR per story, in a new stream (RS031, RS031), on the branch `cv-016-nautilus-on-linux` re-cut from `main` after the merge of DS-003.

## What the Bench Has to Prove

- **P1** The shell finds the runtime in an installed layout and in an AppImage (TS-1's tests on the Mac; US-1 on the bench).
- **P2** The AppImage is built on the bench, and its size and the build's time and disk use are recorded.
- **P3** It starts from a folder of its own, makes a Mirror, installs Pi, connects a provider and answers a turn.
- **P4** A second run, with a different mount, finds the same Mirror and the same conversation.
- **P5** On a stock Mint, what the first start does without `libfuse2`, with it, and with `--appimage-extract-and-run`; the documented command is the one that was proven.
- **P6** The workflow's steps run by hand in the order it will run them, before it is written.

## Risks

- **Disk and time on the bench.** A release build needs several GB beyond the clone and the `target` folder of the development build, and the VM's free space was 5 GiB when last looked at; the Navigator checks `df -h` before US-1.
- **Tauri's bundler downloads its AppImage tooling at build time** from GitHub; a failure there is the bench's network, not the plan, but the build cannot start without it.
- **The updater on a Mint desktop** is DS-005's; the plan does not claim that it works. TS-2 only makes the artifacts that DS-005 will sign.
- **An AppImage built on 22.04 is measured only on Mint 22.** The plan does not say it runs on older systems.
- **The clipboard library of CR345** may add a run-time dependency that the AppImage has to carry; it is decided when CR345 is, not here.
- **The VM clone has to take DS-003's merge** as a patch of the merge's own diff before this work, as the earlier stories did.

## Not Done

Nothing was built when the plan was approved. The VM's free disk was asked of the Navigator before US-1; his answer came as an empty placeholder, so it is still unknown.

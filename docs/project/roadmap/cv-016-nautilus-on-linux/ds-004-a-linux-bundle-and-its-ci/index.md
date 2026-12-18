[< CV-016](../index.md)

# CV-016.DS-004 - A Linux Bundle and Its CI

**Status:** ✅ Done 2026-12-06. Selected by the Navigator on 2026-12-06 and its [plan](plan.md) approved the same day as written; the refinement stream [RS031](../../../refinement/rs031-nautilus-on-linux-the-bundle/index.md) carried one CR per story (CR347 to CR351), all `done`. Merged into `main` on 2026-12-06 by `0fc52475` (`--no-ff`, on the Navigator's word); nothing is pushed.

## Outcome

There is a Linux artifact a person can install and the updater can replace, built by CI the way the Windows installer is. It is the first of the two stories of the self-update half of the bar of basic use (DS-005 is the other).

## Stories

| Code | Story | Type | Status |
|------|-------|------|--------|
| TS-1 | The shell finds its resources on Linux | Technical Story | ✅ Done |
| TS-2 | The bundle config names the AppImage | Technical Story | ✅ Done |
| US-1 | Build the AppImage and run it on the bench | User Story | ✅ Done |
| US-2 | Know what the AppImage needs from the machine | User Story | ✅ Done |
| TS-3 | A workflow builds the Linux release on a runner | Technical Story | ✅ Done |

## Done Condition

Every story is done, the bench shows the AppImage built, started, making a Mirror and answering a turn, the FUSE question has a measured answer written down, and every failure met on the way is recorded with its owner. Signing, the manifest and the update itself are DS-005.

## Reading of the Bench (2026-12-06)

**What the bench proved.** On Linux Mint 22 Xfce (WebKitGTK 2.52.6, x86_64):

- **The AppImage builds and runs.** `npm run tauri:build:user:unsigned` made `Nautilus for Mirror_0.4.0-alpha.36_amd64.AppImage` of 127 MB in 11 min 32 s (US-1); the first-run screen, a Mirror, a turn and a restart with the conversation worked from it; the Mirror host runs from the mount (`.../usr/lib/Nautilus for Mirror/mirror-host/`), which is what `bundled_resources_dir` was made to find (TS-1, TS-2).
- **FUSE was measured and the plan's premise fell.** The runtime of the AppImage is a static program, so it does not need `libfuse2`; what it needs is a **setuid `fusermount`** on the `PATH` (the `fuse3` package), which Mint 22 carries. Without it the runtime refuses at once, in the terminal, with a pointer to what to read and exit code 127. `--appimage-extract-and-run` is the fallback: it keeps `APPIMAGE` set (what the updater replaces), costs about 3 s cold and 406 MB of `/tmp`. The start to the window's existence is 1.1 s mounted (US-2).
- **The workflow's steps ran by hand.** The frontend suite (443 files, 3778 tests, none failed), `cargo test --locked` (679 passed), the type-check and build of the frontend, the smoke start under `Xvfb` and the descriptor all passed on the bench (TS-3); the type-check caught a fault of the story's own test first.

**What the bench found, and who owns each finding.**

| Finding | Owner |
|---|---|
| The AppImage needs a setuid `fusermount` (`fuse3`), not `libfuse2`; Mint 22 has it; without it the refusal is clear | DS-005: the release notes and the download page say so, and name `--appimage-extract-and-run` as the alternative; the Navigator's choice of 2026-12-06 is the route (the AppImage alone, the `.deb` outside the first release) |
| `GStreamer element appsink not found` at every start of the AppImage, though the system has the element; the usual cause is that the media framework is not bundled (`bundleMediaFramework`); not checked against `tauri:dev`; whether voice and media work is not measured | DS-006 (voice on Linux); DS-005 if the first release must play or record media |
| The paste of an image still attaches nothing on Linux: the native clipboard library has not been packaged | [CR345](../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr345-paste-an-image-on-linux-through-the-native-clipboard.md), captured, unchanged |
| The Linux build prints nine dead-code warnings for macOS-only code | A note, no CR; a `cfg` on those items would silence them |
| The carry suite had a test that expects a macOS clone on ext4; it now runs only on macOS (the suite is green on Linux) | Done in CR351; recorded here because it changes an existing test |

**What stays open.**

- **The first run of the workflow on GitHub.** A tag push is a release act, and nothing was pushed. What a hand run cannot show: the build libraries on Ubuntu 22.04 (the bench is 24.04 based), whether the runner's `Xvfb` needs more than the script sets, whether the runner can mount the AppImage (the script falls back and says so), and the build's time against the 90 minutes the job allows.
- **Not measured:** other distributions (Ubuntu desktops, minimal installs, Fedora), what a double click shows on a machine without the mount helper, the first start after boot, Wayland, ARM64.
- **Not done and DS-005's:** the signature with the updater key on the publisher's machine, the `linux-x86_64` manifest, the update itself and `docs/release/linux-release.md`.
- **Merge and push.** The DS-004 code (`ca50e677` TS-1, `27573e3c` TS-2, `5c8707f3` and `d1af9ebd` TS-3) was merged into `main` by `0fc52475` on the Navigator's word. On the merged result, in a clean environment on the Mac: `tsc` with no error, the frontend suite 445 files and 3784 tests passed (10 skipped), and `cargo test --locked` 679 passed twice. **A first run of `cargo test` failed two voice tests** (`voice_transcription::tests::runs_component_and_deletes_temporary_audio_on_success_and_timeout` and `a_transcription_that_fails_says_whether_the_program_could_start`, which expect the error code `voice_transcription_failed`); they passed alone and in the two full runs after, and the merge did not touch that file, so they read as a flake of tests that start a process under load, the class CR324 recorded, not as a fault of the merge; the cause was not found. The push stays the Navigator's word.

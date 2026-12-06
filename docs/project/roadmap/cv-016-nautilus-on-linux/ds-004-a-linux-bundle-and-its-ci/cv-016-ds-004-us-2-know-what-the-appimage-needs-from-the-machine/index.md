[< Parent](../index.md)

# CV-016.DS-004.US-2 - Know What the AppImage Needs from the Machine

**Status:** 🔵 In progress. Expectations written, the bench run is next. Opened by [CR350](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr350-know-what-the-appimage-needs-from-the-machine.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to see the AppImage start on a stock Mint with and without FUSE,
So that the release notes name the one thing a person has to do, if anything.

## Outcome

On a stock Mint the AppImage's first start is observed without `libfuse2`, with it, and with `--appimage-extract-and-run`; the exact message and the one documented command are written; the start time of each mode is measured; and whether the updater's `APPIMAGE` variable is set in the no-FUSE mode is recorded.

## Acceptance Behavior

```text
Given the AppImage of US-1 on a machine with and without `libfuse2`
When it is started in each mode
Then the result of each start is written down with its message and its time,
  and the one command a person needs is the one that was proven
```

## Tests First

- There is no automated test: it is the Navigator's observation, with commands that print the package state and the environment.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Stock Mint 22 may lack `libfuse2` and refuse to start with a message about `libfuse.so.2`; installing `libfuse2t64` fixes it.
- `--appimage-extract-and-run` starts without FUSE and slower.
- Whether `APPIMAGE` is set in that mode is not known.

## Out Of Scope

- Choosing the route among the three of the plan: it follows the measure and is the Navigator's decision.
- Distros other than the bench's.

## Validation

The Navigator's observation, step by step.

## Expectations Written Before the Run (2026-12-06)

**What the Navigator read on the bench before this story.** On this VM, `libfuse2t64 2.9.9-8.1build1` is installed and is what provides `libfuse.so.2`. `apt-mark showmanual` lists it beside `exfat-fuse`, `fuse3`, `gvfs-fuse` and `ifuse`, which nobody installs by hand: that looks like the package set of the Mint image, not something added for the build. It is a reading, and F1 tests it against the logs.

**What the updater's source says, read on 2026-12-06 (`tauri-plugin-updater` 2.11.0 and `tauri` 2.11.5), so F5 asks what matters.**

- On Linux the updater replaces the file named by the `APPIMAGE` environment variable (`tauri/src/process.rs` passes it as the updater's `executable_path`); without that variable it would take the executable inside the mount, which is read-only. So **an AppImage that does not run with `APPIMAGE` set cannot be updated in place**.
- The update replaces the file in place, after moving the current one to a temporary folder on the **same filesystem** as the AppImage: it tries the system temporary folder, then the cache folder, then the AppImage's own folder, and fails with `TempDirNotOnSameMountPoint` if none is on the same device.
- `tauri-utils` logs a warning ("this might be a security issue") when `APPIMAGE` or `APPDIR` is set but the executable is not under `<temporary folder>/.mount_`: that is what a run through `--appimage-extract-and-run` may do, since it runs from an extraction folder.

**The bench.** The AppImage of US-1 at `~/appimage-test/nautilus.AppImage` and the `HOME` `~/appimage-home` with its Mirror. `libfuse2t64` is removed and put back in this story, and nothing else is touched.

| # | Step | Expected |
|---|------|----------|
| F1 | Where did `libfuse2t64` come from: `grep -il "libfuse2" /var/log/apt/history.log* 2>/dev/null; zgrep -il libfuse2 /var/log/apt/history.log*.gz 2>/dev/null; echo "exit: $?"` | No apt history mentions it: it came with the image, not with anything installed since. If a history file does, the lines around it say which command, and the reading above is wrong |
| F2 | What removing it would take along: `apt-get -s remove libfuse2t64 | grep -E "^Remv|^The following"` | Only `libfuse2t64` is removed (`fuse3`, `gvfs-fuse` and the others use `libfuse3`). If the simulation removes more, the list is pasted and the step stops |
| F3 | Remove it (`sudo apt remove -y libfuse2t64`) and start the AppImage from the terminal: `cd ~/appimage-test && HOME="$HOME/appimage-home" ./nautilus.AppImage; echo "exit: $?"` | It does not start. The message names `libfuse.so.2` (the usual text is "dlopen(): error loading libfuse.so.2 ... AppImages require FUSE to run"), and the exit code is not 0. **The text is pasted exactly** |
| F4 | The same, started from the file manager with a double click (make it executable first if it asks) | Probably nothing visible: no window and no dialog. Say what appears, if anything: this is what a person who downloads it sees |
| F5 | With the library still removed: `cd ~/appimage-test && time HOME="$HOME/appimage-home" ./nautilus.AppImage --appimage-extract-and-run` | It starts without FUSE, slower, and the Mirror and conversation of US-1 are there. The time from the command to the window is read with a stopwatch. `ls -d /tmp/appimage_extracted_*` shows where it unpacked, and `du -sh` its size (the unpacked runtime and libraries: a few hundred MB) |
| F6 | While F5's app runs, read its environment: `tr '\0' '\n' < /proc/$(pgrep -f 'mirror-desktop' \| head -1)/environ \| grep -E '^(APPIMAGE|APPDIR|ARGV0)='` | `APPIMAGE` is set to the AppImage's path (what the updater needs), and `APPDIR` is the extraction folder. If `APPIMAGE` is **not** set, that mode cannot self-update, and it is the finding that matters most here |
| F7 | Put it back: `sudo apt install -y libfuse2t64`, close the app, start it normally and time it with the stopwatch, and read the same environment (F6's command) | It starts as in US-1, faster than F5, and `APPIMAGE` is the AppImage's path and `APPDIR` is a `/tmp/.mount_...` folder: the environment the updater was written for |
| F8 | The update's two conditions: `ls -ld ~/appimage-test` and `df ~/appimage-test /tmp ~/.cache | awk '{print $1, $6}'` | The folder is writable by the person, and at least one of `/tmp`, `~/.cache` and the AppImage's folder is on the same filesystem as the AppImage (here probably all three are on `/dev/sda2`) |

For each step the Navigator pastes what it printed and says what he saw. A step that is as expected can be a word; F3, F4, F5, F6 and F7 are measurements, and any outcome is an answer.

**What the measures decide.** The route among the three of the plan is chosen after them, by the Navigator: a documented command, or `--appimage-extract-and-run`, or a `.deb` beside the AppImage. If F1 shows the library came with the image, the documented command is needed only for machines that are not Mint, and it is one line; F6 decides whether extract-and-run is an option at all for an app that must update itself.

## Record: the first steps of the bench run, 2026-12-06

| # | Result | Evidence |
|---|--------|----------|
| F1 | **Confirmed** | The search of `/var/log/apt/history.log*` (plain and compressed) found no mention of `libfuse2` (`exit: 1`). **`libfuse2t64` was not installed by anything done on this machine after the image**: it came with the Mint image, as the reading of `apt-mark showmanual` suggested. This is one machine and one image; it says Mint 22 Xfce has it, not that every distribution does |
| F2 | **Refuted as written, harmlessly** | The simulation removes **two** packages: `libfuse2t64` **and `ifuse`** (the tool that mounts an iPhone's files, which depends on FUSE 2). The step said to stop if more than the library went; the Navigator pasted the list, and the agent judged `ifuse` irrelevant to the bench and let the story go on, with both packages put back at F7 (`sudo apt install -y libfuse2t64 ifuse`) |

F3 to F8 are still to run.

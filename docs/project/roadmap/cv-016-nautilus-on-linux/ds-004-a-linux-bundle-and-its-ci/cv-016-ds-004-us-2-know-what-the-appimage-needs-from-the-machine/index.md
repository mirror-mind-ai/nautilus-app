[< Parent](../index.md)

# CV-016.DS-004.US-2 - Know What the AppImage Needs from the Machine

**Status:** ✅ Done 2026-12-06, validated by the Navigator after the bench run (F1 to F12). He chose the route: the AppImage alone, `fuse3` named in the release notes and the download page, `--appimage-extract-and-run` as the alternative, the `.deb` outside the first release. Opened by [CR350](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr350-know-what-the-appimage-needs-from-the-machine.md) on 2026-12-06.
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

## Record: F3 to F8, 2026-12-06 (second part of the bench run)

| # | Result | Evidence |
|---|--------|----------|
| F3 | **Refuted: the AppImage started with `libfuse2t64` removed** | `sudo apt remove -y libfuse2t64` removed it (and `ifuse`, as the simulation said). The AppImage started from the terminal and printed only the web view's graphics warnings (`libEGL warning: DRI3 error: Could not get DRI3 device`, `egl: failed to create dri2 screen`, a VM without 3D acceleration) and `GStreamer element appsink not found. Please install it.`. **No message about `libfuse.so.2`.** The pasted output has no `exit:` line, so the exit code of that run was not seen |
| F4 | **Confirmed in what it shows, not as predicted** | "Abriu na tela de create your mirror": a double click in the file manager also starts the app, with no FUSE refusal. The first-run screen is the expected one, since a double click runs with the person's own `HOME`, not `~/appimage-home` |
| F5 | **Measured, but not as a start time** | `./nautilus.AppImage --appimage-extract-and-run`, library removed: it started. `time` reported `real 0m24,367s` (`user 3.7s`, `sys 1.7s`), which is the whole life of the process up to the Navigator closing it, so it is **not** the time to the window. The size of `/tmp/appimage_extracted_*` was not given |
| F6 | **Confirmed: `APPIMAGE` is set in the extract-and-run mode** | `ARGV0=./nautilus.AppImage`, `APPDIR=/tmp/appimage_extracted_f5bf1effa3ccd578fa6e73dd527d24b3`, `APPIMAGE=/home/alisson/appimage-test/nautilus.AppImage`. The updater's source reads `APPIMAGE` as the file to replace, so **that mode does hold the variable the self update needs**; that the update itself works is DS-005's to show |
| F7 | **Library back, but the step was run as F5** | `sudo apt install -y libfuse2t64` installed it. The Navigator then ran the **same** `--appimage-extract-and-run` command again (`real 0m16,933s`), and not a normal start, so the normal start's time and its environment (`APPIMAGE` with a `.mount_` `APPDIR`) are **not measured**. The two `time` figures (24.4 s and 16.9 s) are processes' whole lives, and compare nothing |
| F8 | **Confirmed** | `~/appimage-test` is `drwxrwxr-x alisson alisson`, writable by the person, and `/tmp`, `~/.cache` and the AppImage's folder are all on `/dev/sda2`: both conditions of the in-place update hold here |

**What this changes in the plan's premise.** The plan assumed the AppImage needs **FUSE 2** (`libfuse.so.2`) and that its absence would stop it. On this machine it did not: with `libfuse2t64` removed, the Tauri-built AppImage still started. The most likely reading is that its runtime is a static one that mounts through **FUSE 3** and the `fusermount3` the system's `fuse3` package provides (here `fuse3` and `libfuse3-3` are installed, and `fuse3` is among the manually installed packages of the image), but that is **not yet shown**: it needs the type of the runtime (`ldd` on the file) and which program does the mount. If it holds, what the AppImage needs from a Mint 22 or Ubuntu 24.04 desktop is `fusermount3`, which those images carry, and the documented `libfuse2` command of the plan is **not needed for them**; machines without `fuse3` (a minimal install, a container) are not measured.

**What came with the run and is not FUSE's.** `GStreamer element appsink not found` is a media-framework warning of the web view. Whether the machine lacks the GStreamer plugin set or the AppImage does not carry it is not known (the bundler downloaded a GStreamer plugin script, so it tried); it concerns recording voice and media in the web view, DS-006's, and is noted here so it is not lost. The graphics warnings are the VM's.

**Still to run, F9 to F11, asked next:** the type of the runtime and the program that mounts (F9), the normal start measured the way the plan wanted, with a window detector and the environment (F10), and where the GStreamer element is on the machine (F11).

## Record: F9, 2026-12-06

| # | Result | Evidence |
|---|--------|----------|
| F9 | **Confirmed in its first half** | `ldd nautilus.AppImage`: "not a dynamic executable". `file`: `ELF 64-bit LSB pie executable, x86-64, ... static-pie linked, ... stripped`. **The AppImage's runtime is a static program: it does not link `libfuse.so.2` or any shared library**, which is why removing `libfuse2t64` did not stop it. On the machine, `/usr/bin/fusermount3` is a setuid root program (`-rwsr-xr-x root root`, 39296 bytes) and `/usr/bin/fusermount` is a link to it. `dpkg -S /usr/bin/fusermount3` found no package, because the system is merged-usr and the package records the file under `/bin`; the owner is a command to run again with the name alone (`dpkg -S fusermount3`), and it is expected to be `fuse3` |

**What F9 settles and what it does not.** It settles that the AppImage does not need **libfuse2**: its runtime carries the FUSE client code inside itself. What such a runtime still needs, to mount itself as a person who is not root, is a setuid helper, `fusermount3` (or `fusermount`), and the kernel's `fuse` module; here both are there. It does **not** settle what the AppImage prints when the helper is missing or unusable, which is what a person on a minimal system would see. F12 shows that without removing a package.

F10 and F11 are still to run.

## Record: F10, the normal start, 2026-12-06

| # | Result | Evidence |
|---|--------|----------|
| F10 (normal start) | **Measured: 1.9 s** | Started in the background from `~/appimage-test` with `HOME=~/appimage-home`, with a loop that waited for a window named "Nautilus for Mirror": `janela apos 1.9 s`. **Caveat:** `xwininfo -root -tree` lists windows that exist even if they are not yet mapped, and the app creates its window hidden and shows it a moment later (`visible: false` in `tauri.conf.json`, shown at the `Ready` event), so 1.9 s is the time to the window's existence and a little less than the time it is seen. The size of that gap was not measured |

The same measure in the extract-and-run mode, and F11 and F12, are still to run, one step at a time at the Navigator's request.

## Record: F10 in the extract-and-run mode, 2026-12-06 (not valid)

The Navigator ran the same measure with `--appimage-extract-and-run` and got `janela apos 1.8 s`. The shell also printed `[1] Done` for the **earlier** instance, which was still open when the loop started. The loop waits for any window named "Nautilus for Mirror", so it most likely matched the old window, which was still there, and not the new one: **the figure is discarded**, and the normal start's 1.9 s is held with the same doubt (it ran after F7's app had been closed, but nothing checked that no window existed). The measure is repeated after the loop first waits for no window to exist.

## Record: F10 in the extract-and-run mode, repeated with the window cleared first, 2026-12-06

The loop first waited for no window named "Nautilus for Mirror" to exist, then started the AppImage with `--appimage-extract-and-run`: `janela apos 0.7 s`.

**How to read it.** The figure is valid as a measure of the window's existence (the loop waited for the old one to go), and it is **shorter than the normal start's 1.9 s**, which is the opposite of what the plan predicted (extraction before start). The likely reason is that the extraction folder was **already there**: the earlier runs of this mode left `/tmp/appimage_extracted_f5bf1effa3ccd578fa6e73dd527d24b3`, and the instance stopped with `pkill` here cannot have cleaned up after itself, so this run probably reused it, which makes it a **warm** start. The extraction's cost, the folder's size and the time of a **cold** start (nothing in `/tmp` yet) are not measured; that is the next single step. The 1.9 s of the normal start still carries the doubt written above.

## Record: the cold start in the extract-and-run mode, 2026-12-06

With every `/tmp/appimage_extracted_*` removed first (the `ls` confirmed none existed), the cold start printed `janela apos 3.0 s`, and `du -sh` of the folder it made read **406M** (`/tmp/appimage_extracted_f5bf1effa3ccd578fa6e73dd527d24b3`).

| Mode | Time to the window's existence | Where it runs from | Disk used |
|------|-------------------------------|--------------------|-----------|
| Normal (mounted) | 1.9 s (not checked against an old window; to be repeated) | a read-only mount in `/tmp/.mount_...` | none beyond the 127 MB file |
| Extract-and-run, **cold** | **3.0 s** | `/tmp/appimage_extracted_<hash>`, 406 MB | **406 MB in `/tmp`** |
| Extract-and-run, **warm** (the folder already there) | 0.7 s | the same folder | the same 406 MB |

So the extraction costs about **2 to 3 seconds and 406 MB of `/tmp`** on this VM, and a later start that finds the folder is faster than the mounted one. Whether the folder is removed when the app exits normally was not looked at (the earlier runs were stopped with `pkill` or closed, and left one behind). The figures are one machine, two CPUs and no GPU.

## Record: the normal start, measured clean, 2026-12-06

After closing every instance and waiting for no window, the normal start printed `janela apos 1.1 s`, and the environment of the running app read:

```
ARGV0=./nautilus.AppImage
APPDIR=/tmp/.mount_nautilncBGnD
APPIMAGE=/home/alisson/appimage-test/nautilus.AppImage
```

**F7's environment half is confirmed:** in the normal mode `APPIMAGE` is the AppImage's own path (the file the updater replaces) and `APPDIR` is a `/tmp/.mount_...` folder, the layout `tauri-utils` expects; and the mount's name differs from the earlier run's (`.mount_nautilLNCoco` in US-1, `.mount_nautilncBGnD` here), so **a different mount path on each run is observed**, which closes B7's open point.

| Mode | Time to the window's existence | Notes |
|------|-------------------------------|-------|
| Normal (mounted), clean | **1.1 s** | the file had been read several times already, so the system's cache is warm; a first start after boot was not measured |
| Extract-and-run, cold | 3.0 s | 406 MB written to `/tmp` |
| Extract-and-run, warm | 0.7 s | the extraction already there |

The earlier 1.9 s of the normal start is replaced by 1.1 s. Every figure is the window's existence, on this VM.

## Record: F12, a machine without the mount helper, 2026-12-06

With the setuid bit taken off `/usr/bin/fusermount3` (`-rwxr-xr-x`), the AppImage did not start. Its whole output, pasted as it came:

```
Error: No suitable fusermount binary found on the $PATH
Error: $FUSERMOUNT_PROG not set

Cannot mount AppImage, please check your FUSE setup.
You might still be able to extract the contents of this AppImage 
if you run it with the --appimage-extract option. 
See https://github.com/AppImage/AppImageKit/wiki/FUSE 
for more information
open dir error: No such file or directory
exit: 127
```

The bit was put back in the same command (`-rwsr-xr-x` after), so the machine is as it was.

**What F12 shows.** The refusal is **explicit, in the terminal, with a pointer to what to read, and exit code 127**. What the runtime lacks is "a suitable `fusermount` binary on the `$PATH`", with "suitable" meaning a setuid one: here it was present and unusable, and that was enough to refuse. The message names FUSE and not `libfuse2`. Two of its lines are not about the cause: it suggests `--appimage-extract` (which unpacks the files and does not run the app), and ends with `open dir error: No such file or directory`, a noise line of the runtime. A person who starts the AppImage from the file manager would not see this text (F4 was done with FUSE available and shows only that it opens, so what a double click shows on a machine **without** the helper is not observed).

## What the measures say about the three routes of the plan

| Route | What the bench shows |
|---|---|
| **A documented command** | What the AppImage needs is **a setuid `fusermount` on the `PATH`** (the `fuse3` package here; `fusermount` is a link to `fusermount3`), not `libfuse2`. Mint 22 Xfce carries it by default (`fuse3`, `libfuse3-3` and `gvfs-fuse` are in the image). The command for a machine without it would be `sudo apt install fuse3`, named by the runtime's own message. Ubuntu 22.04 and 24.04 desktops and minimal systems were **not measured**, so the sentence is written for Mint 22 and as a rule of the runtime, not as a claim about every distribution |
| **`--appimage-extract-and-run`** | Works without a mount, **and keeps `APPIMAGE` set**, so a self update is not ruled out by it. It costs about 3 s on a cold start and **406 MB** of `/tmp` per extracted copy, and leaves the folder behind when the app is stopped abruptly. It is a fallback for machines where FUSE cannot be used, not the way to ship |
| **A `.deb` beside the AppImage** | Not needed by anything measured: the AppImage starts on a stock Mint 22 with no package added, and the `.deb`'s cost (a password at every update) is the plan's reason against it as first artifact |

**The recommendation that follows, for the Navigator to decide:** ship the AppImage alone; say in the release notes and on the download page that it needs `fuse3` (`fusermount`) and that Mint 22 has it; give `--appimage-extract-and-run` as the fallback for machines without it; keep the `.deb` as an option for later and not part of the first release. The distribution's FUSE package is not a thing the app can install for the person.

**Still to run:** F11, where the GStreamer element is on the machine, which is not about FUSE and is DS-006's to use.

## Record: F11, the GStreamer element, 2026-12-06

`gst-inspect-1.0 appsink` on the machine printed the element's details (`Long-name AppSink`), and `dpkg -l` shows `gstreamer1.0-plugins-base 1.24.2-1ubuntu0.3` installed. **The machine has the element; the AppImage said it did not find it** (`GStreamer element appsink not found. Please install it.` at every start). So the warning is not a missing system package: the web view inside the AppImage looks for its media plugins somewhere they are not. The usual cause is that the AppImage points the web view at a plugin folder of its own, which is empty because the media framework is not bundled (Tauri has a bundle option for it, `bundleMediaFramework`, off by default); that is **a clue, not shown here**, and it was not checked whether `tauri:dev`, which uses the system's plugins, prints the same warning.

**Owner: DS-006 (voice on Linux) for what it affects, and DS-004 if the first release must play or record media.** The app worked in every step of US-1 and US-2 with the warning present, so it is not a blocker for the AppImage's first release; whether the web view can record from the microphone or play media in it is not measured.

## Summary of the story's measures (for the Navigator's validation)

- **FUSE:** the AppImage needs a setuid `fusermount` (the `fuse3` package), not `libfuse2`; Mint 22 has it; without it the runtime refuses with a clear message and exit 127; `--appimage-extract-and-run` is a fallback that keeps `APPIMAGE` set, costs about 3 s cold and 406 MB of `/tmp`.
- **Start:** 1.1 s to the window mounted, 3.0 s cold and 0.7 s warm extracted, on this VM.
- **Environment the updater reads:** `APPIMAGE` is the file's path and `APPDIR` a `/tmp/.mount_...` folder (normal mode), and `APPIMAGE` stays set in extract-and-run; the updater's two conditions (a writable folder, a temporary folder on the same filesystem) hold here.
- **What the story leaves open:** machines other than the bench's (Ubuntu desktops, minimal installs), what a double click shows without the helper, and the first start after boot.
- **The Navigator's choice of the route:** recommended and not yet decided.

## Decision, 2026-12-06 (Navigator)

"Aprovo a recomendação do FUSE: só o AppImage, fuse3 documentado, extract-and-run como alternativa, .deb fora da primeira release." The wording of the release notes and of the download page is DS-005's, with the open points of the summary above (other distributions, a double click without the helper, the first start after boot) stated as unmeasured. The GStreamer warning (F11) is carried to DS-006.

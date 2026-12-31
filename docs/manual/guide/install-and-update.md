---
covers:
  - README.md
  - get.ps1
  - config/linux-compatibility.json
  - docs/release/linux-release.md
  - docs/release/macos-arm64-release.md
  - docs/releases/v0.4.0-alpha.37.md
  - src/app/UpdateRestartNote.tsx
  - src/app/InstallationIncomplete.tsx
  - src-tauri/tauri.nautilus-update.conf.json
  - src-tauri/src/main_window_birth.rs
---

# Installing and Updating

Nautilus for Mirror runs on macOS (Apple chip and Intel), on Windows, and on Linux as a Preview. Every build is an
alpha, and none is signed by Apple or code-signed for Windows yet, so each system warns the first time. This chapter
says how to get the app on each system, what those warnings mean, and what happens when it updates itself.

## macOS

There are two builds. To know which Mac you have, open the Apple menu, then **About This Mac**: "Chip" with an Apple M
means the Apple chip build, "Processor" with Intel means the Intel build.

- Apple chip (M1 or later): <https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest-arm64.dmg>
- Intel: <https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg>

Open the DMG and drag Nautilus to Applications. The app is not notarized, so the first time macOS refuses to open it.
Open **System Settings › Privacy & Security** and choose **Open Anyway**. After that it opens as any other app.

The Apple chip build does not transcribe voice yet; the Intel build does.

An Intel app on a Mac with an Apple chip keeps working and keeps updating as an Intel app. It never becomes the Apple
chip build by itself: whoever wants the native build downloads it once, and from then on it updates as the Apple chip
build.

## Windows

**One line in PowerShell.** Open PowerShell (Start menu, type *PowerShell*), paste this line and press Enter:

```powershell
irm https://raw.githubusercontent.com/mirror-mind-ai/nautilus-app/main/get.ps1 | iex
```

It downloads the latest installer, checks it against the published SHA-256, and opens it. Downloaded this way, Windows
shows no "Windows protected your PC" warning.

**Or download the installer** from
<https://updates.mirrormind.sh/nautilus/downloads/windows/nautilus-latest-setup.exe>, with
<https://updates.mirrormind.sh/nautilus/downloads/windows/SHA256SUMS> beside it to check the file. Because it is not
code-signed yet, a browser download may show "Windows protected your PC": click **More info**, then **Run anyway**.

Either way it installs for your user only, with no administrator password. Uninstalling removes the program, not your
Mirror and not the app's data.

### "An Application Control policy has blocked this file"

That is **Smart App Control**, on Windows 11. It blocks every program that is not code-signed, and Nautilus is not
code-signed yet. Windows makes no exception for one program, so there is nothing to allow for Nautilus alone.

The PowerShell line checks for it before downloading anything: when Smart App Control is on, it says so and stops,
with nothing downloaded. The only way to install is to turn Smart App Control off (**Windows Security › App & browser
control › Smart App Control settings › Off**). That applies to every program on the computer, not only to Nautilus.
Read what that screen says before you change it: it is the one that states what turning it off means on this computer.
Microsoft says recent Windows 11 updates let you turn it back on in the same screen once Nautilus is installed; on an
older Windows, turning it back on needs a reset or a reinstall
([Microsoft's Smart App Control FAQ](https://support.microsoft.com/en-us/topic/what-is-smart-app-control-285ea03d-fa88-4d56-882e-6698afdb7003)).
While Windows is still evaluating whether to turn Smart App Control on, it blocks nothing, and the line goes on.

### "Nautilus could not create its window, so it is closing"

Nautilus never stays running with nothing on screen. When it starts and its window cannot be created, on Windows it
first closes and starts itself again, once, letting only DLLs signed by Microsoft load into its own process; you may
notice it take a second longer to open. This was seen with a banking protection module that loads its DLLs into other
programs: with them inside Nautilus, the window was refused. While Nautilus runs that way, a program that works by
loading its own DLL into other apps does not reach it. The programs Nautilus itself starts are not affected.

If the window still cannot be created, or on macOS and Linux, Nautilus says "Nautilus could not create its window, so
it is closing." and ends. Opening it again may work. If it does not, report it at
<https://github.com/mirror-mind-ai/nautilus-app/issues>, saying which version you run.

## Linux (Preview)

The Linux build is one AppImage for 64-bit Intel and AMD (x86_64), published with every release since 0.4.0-alpha.37.
It is a Preview: proven on one Linux Mint 22 machine (Xfce, X11), not on other distributions, Wayland or ARM.

What it needs from the machine:

- **glibc 2.35 or newer and WebKitGTK 4.1** (`libwebkit2gtk-4.1`). It is built on Ubuntu 22.04; older bases are not
  claimed.
- **A setuid `fusermount` on the `PATH`**, which is the `fuse3` package. It does not need `libfuse2`. Linux Mint has it.
  Without it, the AppImage stops at once in the terminal (exit code 127).

Download it from <https://updates.mirrormind.sh/nautilus/downloads/linux/nautilus-latest-amd64.AppImage>, with
<https://updates.mirrormind.sh/nautilus/downloads/linux/SHA256SUMS> beside it, then:

```bash
sha256sum -c SHA256SUMS
chmod +x nautilus-latest-amd64.AppImage
./nautilus-latest-amd64.AppImage
```

**Keep it in a folder you own.** An update replaces the file where it lives, so that folder must be writable by you.
There is no menu entry or icon of its own: an AppImage is run, or added to the desktop's menu by a tool you already use.

**Without `fusermount`,** start it with the variable `APPIMAGE_EXTRACT_AND_RUN=1`:

```bash
APPIMAGE_EXTRACT_AND_RUN=1 ./nautilus-latest-amd64.AppImage
```

It unpacks the AppImage into `/tmp` first (about 3 seconds and about 400 MB) and runs from there. Use the variable,
not the option `--appimage-extract-and-run`: an update restarts the app by its path, the variable goes with the
restart and the option does not, so with the option the update installs and the app does not come back.

## Updating

Nautilus updates itself. When a new version exists, the version chip offers it, and Settings › Updates shows it too.
The app downloads the update and checks its signature before installing anything. While it installs, the app says:

> Nautilus will close and reopen by itself in a few minutes. There is no need to open the app again until this process finishes.

So **the app closing by itself in the middle of an update is expected.** It comes back as the new version, with your
Mirror, your Journeys and your Conversations. Opening it again before it returns is what to avoid.

- **macOS.** Each build updates within its own kind: an Apple chip app is offered only Apple chip updates, and an Intel
  app only Intel ones.
- **Windows.** The update installs silently, with no installer window, for updates from 0.4.0-alpha.34 on. Before it
  replaces the program, the installer ends the app's own background processes, which would otherwise hold its files.
  If an installation is still left incomplete, the app opens on a screen titled **Install Nautilus again**, which
  gives the reason. Your Mirror home is not affected: install Nautilus again (the PowerShell line or the installer
  above), and its Journeys, Conversations and memory open as before.
- **Linux.** The update replaces the AppImage file where it lives and restarts it. If that folder is not writable by
  you, the update is refused after the download with "Permission denied (os error 13)", and the AppImage that was there
  stays intact. After an update started from `APPIMAGE_EXTRACT_AND_RUN=1`, the previous extraction (about 400 MB) stays
  in `/tmp`.

## Sources

For the people who build Nautilus, the documents this chapter is drawn from:
[the README](https://github.com/mirror-mind-ai/nautilus-app/blob/main/README.md),
[the Linux release guide](https://github.com/mirror-mind-ai/nautilus-app/blob/main/docs/release/linux-release.md) and
[the macOS arm64 release guide](https://github.com/mirror-mind-ai/nautilus-app/blob/main/docs/release/macos-arm64-release.md).

[< Explorations](../)

# Hand-off: the Linux Text for the Site

**For:** the website Journey. **From:** CV-016.DS-005 of this Journey (`mirror-desktop`), 2026-12-07. **Nothing here has been applied to the site.**

## The gate

Do not publish any of this until the first release through the Linux route exists: the AppImage is at `https://updates.mirrormind.sh/nautilus/downloads/linux/nautilus-latest-amd64.AppImage` and `SHA256SUMS` beside it. Today nothing is published for Linux; the workflow and the route have not run on GitHub or against the real host. The Navigator says when the gate opens. If the site goes first, it would link a file that is not there.

## Facts to state, and where each was measured

- **Status: Preview.** x86_64 only, one AppImage, proven on one Linux Mint 22 (Xfce, X11) machine. Other distributions, Wayland and ARM64 were not measured.
- **Needs a setuid `fusermount` on the PATH** (package `fuse3`). Linux Mint 22 has it. It does not need `libfuse2`. Without it the AppImage refuses in the terminal ("Cannot mount AppImage") and a double click shows nothing we measured.
- **Alternative without it:** start with the variable `APPIMAGE_EXTRACT_AND_RUN=1`. Name the **variable, not the option** `--appimage-extract-and-run`: after an update the app restarts by inheriting the environment, so with the option on a machine without `fuse3` the update installs and the app does not come back, silently.
- **Starts on glibc 2.35 or newer** (built on Ubuntu 22.04) and needs WebKitGTK 4.1.
- **Put the file in a folder you can write.** An update replaces the file where it lives.
- **Updates itself** from the version chip, as on the other systems, and keeps your Journeys and conversations.
- **No menu entry, no code signature** beyond the update signature. Voice is not covered yet.

## Proposed copy (English; translate in the site's own voice)

> **Linux (Preview).** Download the AppImage, check it against `SHA256SUMS`, make it executable and run it:
>
> ```bash
> sha256sum -c SHA256SUMS
> chmod +x nautilus-latest-amd64.AppImage
> ./nautilus-latest-amd64.AppImage
> ```
>
> It is built for 64-bit Intel/AMD and tested on Linux Mint 22. It needs `fuse3` (already there on Mint). Keep the file in a folder you own: updates replace it in place.
> Without `fuse3`, start it with `APPIMAGE_EXTRACT_AND_RUN=1 ./nautilus-latest-amd64.AppImage`.

## Where it goes

The page that offers the downloads beside the macOS and Windows ones (the macOS Apple Silicon choice is CV-018.DS-005's). No `get.sh` exists or is planned. The release notes of the first Linux release should carry the same facts; they are written at release time from [the Linux release guide](../../release/linux-release.md), which is the source of truth if this text and it ever differ.

# Nautilus for Mirror

Nautilus for Mirror is a macOS app for working in your Journeys with an agent that knows your [Mirror](https://github.com/mirror-mind-ai/mirror). It is the app of the [Nautilus family](https://github.com/mirror-mind-ai/nautilus), beside the [framework](https://github.com/mirror-mind-ai/nautilus-framework) and the [protocol](https://github.com/mirror-mind-ai/nautilus-protocol). Site: [nautilus.mirrormind.sh](https://nautilus.mirrormind.sh).

**How to install and use it: [the Nautilus Manual](docs/manual/index.md).**

It is a Tauri application for operating Journey-bound Pi and Mirror conversations across Operational, Tactical and Strategic projections. Until 2026-11 it was called Mirror Desktop, and this repository was `mirror-mind-ai/mirror-desktop`; many records below keep that name as history.

The project continues the application body incubated as Nautilus Harness. The transfer record lives in [docs/project/history/nautilus-harness-transfer.md](docs/project/history/nautilus-harness-transfer.md), and the founding exploration lives in [docs/project/explorations/mirror-desktop-core-installer-and-tauri-app-migration](docs/project/explorations/mirror-desktop-core-installer-and-tauri-app-migration).

## Private macOS alpha

Maintainers and authorized testers should follow the canonical [private macOS alpha guide](docs/alpha/private-macos-alpha.md). It separates maintainer preflight, locked build, checksum and private delivery from external runtime binding, disposable Journey validation, bounded evidence and non-destructive rollback.

## Versioned macOS release candidates

Maintainers preparing a versioned candidate should follow the [versioned macOS release candidate guide](docs/release/versioned-macos-release.md). It defines version and tag authority, artifact naming, provenance, promotion and rollback while keeping signing, notarization, publication and self-update as separate authorities.

## Windows

**Install: one line in PowerShell.** Open PowerShell (Start menu, type *PowerShell*), paste this line and press Enter:

```powershell
irm https://raw.githubusercontent.com/mirror-mind-ai/nautilus-app/main/get.ps1 | iex
```

It downloads the latest released installer, checks it against the published SHA-256, and opens it. It installs for your user only, with no administrator password. Downloaded this way, Windows shows no "Windows protected your PC" warning; the script is [get.ps1](get.ps1), short enough to read first. It is the same way in as the [Mirror Mind installer](https://github.com/mirror-mind-ai/mirror-installer)'s.

**Or download the `.exe`** from [the stable address](https://updates.mirrormind.sh/nautilus/downloads/windows/nautilus-latest-setup.exe), with [`SHA256SUMS`](https://updates.mirrormind.sh/nautilus/downloads/windows/SHA256SUMS) beside it to check the file. It is not code-signed yet, so on a browser download Windows may show "Windows protected your PC": click **More info → Run anyway**.

**If Windows 11 has Smart App Control on,** it blocks Nautilus by either way in, because Nautilus is not code-signed yet, and Windows makes no exception for one program. `get.ps1` says so and downloads nothing. To install, Smart App Control has to be turned off (Windows Security → App & browser control → Smart App Control settings), which applies to every program on the computer. Read what that screen says before you go on: it is the one that states what turning it off means on this computer.

Code signing for this installer is being arranged through the
[SignPath Foundation](https://signpath.org/), which signs open source projects
for free. Once it is in place, Windows names SignPath Foundation as the
publisher instead of warning that the download is unsigned.

Once installed, Nautilus updates itself: the version chip offers the update. Uninstalling removes the program, not your Mirror or the application's data.

Both addresses exist from the first release published through the Windows route. A tagged release reaches Windows through that second route, described in the [Windows release guide](docs/release/windows-release.md): CI builds the installer from the tag without the updater key, and the publisher signs it locally, publishes it beside the macOS artifacts and verifies what installed Windows applications poll and what `get.ps1` reads.

## Linux

A Linux build exists as an x86_64 AppImage, a Preview proven on one Linux Mint 22 machine, published with every release since 0.4.0-alpha.37. It needs a setuid `fusermount` (the `fuse3` package) to mount itself and updates itself by replacing its own file, so it belongs in a folder you can write. How a tagged release reaches Linux, what it needs from the machine and what is not covered are in the [Linux release guide](docs/release/linux-release.md).

## Trusted self-update discovery

The read-only self-update discovery contract lives in [docs/update/trusted-self-update.md](docs/update/trusted-self-update.md). It defines the update manifest, compatibility decision and no-mutation boundary before any download or installation work.

The durable state a turn settles into is documented in [docs/architecture/settlement-durable-state-model.md](docs/architecture/settlement-durable-state-model.md). It inventories the eleven artifacts on the settlement path, the order in which a turn touches them, which relations between them are enforced invariants and which are only bounds or lags, and what recovery is permitted to do. Its claims are re-checkable with the read-only scripts in `scripts/diagnostics/`.

Local voice prompt composition is documented in [docs/architecture/voice-transcription.md](docs/architecture/voice-transcription.md). It defines the optional managed `whisper.cpp` component, its Mirror-controlled manifest, the bounded native transcription boundary and the draft-authority rules that keep transcription outside Mirror Core, Pi and the network.

## Website

The Mirror Mind public website now lives in its own repository: [mirror-mind-ai/mirrormind-site](https://github.com/mirror-mind-ai/mirrormind-site).

Domain split:

```text
mirrormind.sh       English / developers
mirrormind.com.br   Português / Brasil
```

Mirror Desktop keeps product and release documentation here, but website changes belong in the dedicated site repository.

## Development

Use the canonical [development environment guide](docs/development/environment-setup.md). It explains how to run the isolated development channel against Mirror Dev without touching the installed daily-use app or production Mirror database.

For a simple collaborator-built Windows executable, use the [Windows manual build guide](docs/windows/manual-build.md). Windows auto-update and signed Windows release publication are not configured yet.

Do not duplicate setup commands in other entry documents; link to the appropriate canonical guide instead.

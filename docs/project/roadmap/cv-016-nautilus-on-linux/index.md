[< Roadmap](../index.md)

# CV-016 - Nautilus on Linux

**Status:** ✅ Done 2026-12-19, the Navigator's word: the Bar is met and basic use works today. Captured from the Navigator on 2026-11-28 ("vamos atualizar o roadmap
ariad para ele receber tudo o que vamos precisar fazer para portar o nautilus pra ele rodar em uma
distribuição linux. Usarei o mint que acabamos de instalar como espaço de testes"); selected by the Navigator on 2026-12-05, after the reading of DS-001.US-2 ("Seleciono a CV-016 e quero começar pela DS-002"). DS-001 was approved on 2026-11-29 as a measurement and is done; no code of the app has been changed yet.

## Outcome

A person on a common Linux desktop installs Nautilus for Mirror as one file, opens it, connects to
their Mirror, works in their Journeys with the same conversation, tree and updates a person has on
macOS and Windows, and is told plainly what the Linux build does not yet do.

## Why (Navigator, 2026-11-28)

Nautilus ships on macOS and Windows. Linux is where many of the people who run their own Mirror and
their own Pi already work. The architecture was written to stay compatible with Linux
([App principles](../../../product/app-principles.md)); this capability turns that intent into a build
someone can install, and into a way to know it works.

## The Test Bench (2026-11-28)

The port is tested in one virtual machine on the Navigator's Mac, so no part of it needs a second
computer.

| Fact | Value |
|------|-------|
| Host | Mac Intel (i7-9750H), 16 GB, macOS 26, UTM 4.7.5 |
| Guest | Linux Mint 22.3 "Zena", Xfce edition, 64-bit (Ubuntu 24.04 base), X11 session |
| Virtualization | UTM, QEMU backend, `Architecture = x86_64`, `virtio-gpu-pci`, no emulation of another CPU |
| Installed | to the virtual disk, with a user and a password; the live ISO is ejected |
| Clipboard and resize | work after `sudo apt install spice-vdagent` and a restart (UTM's Linux guest page requires it) |
| ISO | `linuxmint-22.3-xfce-64bit.iso`, SHA256 checked by the Navigator; it can be deleted from Downloads |
| Disk | about 10 GB real for the guest; the Mac is short of space |

What this bench covers, and what it does not:

- It covers x86_64, glibc, GTK 3 and WebKitGTK 4.1 on X11, the Ubuntu 24.04 family, which is the
  most common base for a first-time Linux user.
- It does **not** cover Wayland, GNOME's own shell, Fedora or Arch libraries, a musl system, or ARM64
  (an Intel host cannot run an ARM64 guest at useful speed). Each is a named risk below, not a claim.

## What We Know Today (read from the repository on 2026-11-28)

These are facts read in the code, not decisions.

**What already helps.**

- The Rust shell has `cfg(unix)` paths, a `xdg-open` reveal, and the OpenRouter key file with 0600
  permissions (`src-tauri/src/platform.rs`).
- `claude_sign_in.rs` already maps Linux to the Claude SDK's Linux packages, and the SDK lockfile
  carries the x64 and arm64 variants, glibc and musl.
- The founding exploration anticipated Linux artifacts with a supported or preview status
  ([exploration](../../explorations/mirror-desktop-core-installer-and-tauri-app-migration/)).
- The Windows line is the model for a second release route: `windows.yml` (CI), `windows-release.yml`
  (the tagged build), `scripts/windows_release.mjs`, `docs/release/windows-release.md`.

**What stops a Linux build today.**

| Gate | Where | What it does today |
|------|-------|--------------------|
| Host pin | `scripts/mirror_host_pin.mjs`, `mirror-host/pin.json` | Knows `darwin-arm64`, `darwin-x64` and `win-x64` only; no Node for Linux |
| A test that wants the refusal | `src/tests/cv010HostPin.test.mjs` | Asserts that `bundleConfig("linux-x64")` throws; it will have to say the opposite |
| Window close | `src-tauri/src/main.rs`, `close_quits_app` and its test | True for Windows only; a test asserts `!close_quits_app("linux")` |
| Lockfile filter | `mirror-host/pi-install.mjs`, `readLockfile` | Filters by os and cpu but not libc, so both glibc and musl Claude SDK variants pass |
| Compatibility floor | `config/runtime-compatibility.json` | Has a macOS floor only |
| Bundle targets | `src-tauri/tauri.conf.json` | `targets: "all"`; Windows narrows it in `tauri.windows.conf.json` (CR247), Linux has no file |
| CI | `.github/workflows/` | No Linux workflow and no Linux release route |
| Updater route | `https://updates.mirrormind.sh/nautilus/{{target}}/{{current_version}}/latest.json` | No Linux target is published, so an installed Linux app would get 404 (the Windows problem of CR287) |
| Voice | `scripts/voice_component_manifest.mjs`, the whisper build scripts | macOS and Windows entries only |

**Not yet known.** None of these has been run: `tauri build` on Linux, the AppImage's behaviour on a
default Mint, whether the frontend passes the
WebKitGTK engine (the macOS 12 floor taught that an old WebKit rejects lookbehind, `.at()` and bare
`color-mix()`), and how the embedded Node, Core and Pi behave under a home with accented characters. The bench carries WebKitGTK 2.50.3 and glibc 2.39, read on 2026-11-29 (TS-1).

## The Bar: Basic Use on Linux (Navigator, 2026-12-05)

The capability is done for its first release when, on the bench, a person can do all of this, in the Navigator's
words: "fazer onboarding, configurar settings, trabalhar com jornadas e navegar nas conversas, enviar turnos, ler o
conteúdo do chat, gerir o campo agêntico, ver o canvas, self update". What is not needed for that stays open.

| Needed for basic use | Carried by |
|----------------------|------------|
| Onboarding, settings, Journeys, conversations, sending turns, reading the chat, the agentic field, the canvas | DS-002 (a host the app can start) and DS-003 (a shell that behaves) |
| Self update | DS-004 (a bundle) and DS-005 (the updater route); this makes the artifact choice a blocker for DS-004 |

Voice (DS-006) is outside the bar and may follow the first release.

## Open Before Planning

- **Which artifact.** AppImage (one file, the updater can replace it) is the working proposal. A
  `.deb` is easier on Mint and Ubuntu but ties updates to a package manager. Flatpak and Snap are
  outside the first release.
- **Which CPU.** x86_64 only, as the first macOS release was Intel-only. ARM64 Linux needs a runner
  or a machine the Navigator does not have today.
- **Wayland.** The bench is X11. A second guest (Ubuntu 24.04 desktop, GNOME on Wayland, an ISO of
  about 6 GB) answers it, and costs disk the Mac is short of.
- **FUSE.** AppImage needs `libfuse2`, which Ubuntu 24.04 no longer installs by default. Whether
  Nautilus asks the person to install it, extracts itself, or ships another way is a decision. On the bench the library is present (TS-1, 2026-11-29).
- **Closing the window.** Quit, as on Windows, or stay in a tray, which Linux desktops do not
  agree on. **Decided 2026-12-05: quit**, the usual behaviour of Linux apps, following the Navigator's "vamos seguir ele".
- **Voice.** Ship the first Linux build without it and say so, or build whisper.cpp for Linux first.
- **Status of the first release.** Proposed: a preview, named as such in the app and on the site,
  until a second machine and a second desktop environment have run it.
- **Where the artifact is described.** The site's Windows pages belong to another Journey and wait;
  the Linux page would be the same kind of request.

## Candidate Delivery Stories

The first story proves the path on the bench; the others widen it. DS-001 was approved on
2026-11-29 and runs as a measurement: it builds nothing for Linux. Nothing else is built before the
Navigator selects the capability. Each story is then split into small CRs, test first, in a new
refinement stream (RS029 is the next free number), as the Windows line was.

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-016.DS-001](ds-001-the-bench-and-a-dev-run/index.md) | The Bench and a Dev Run | The prerequisites for building on Mint are written down and the source app starts on the bench with `npm run tauri:dev`, with whatever it shows recorded, including the WebKitGTK version and the first visible breakages | ✅ Done |
| [CV-016.DS-002](ds-002-a-linux-host-runtime/index.md) | A Linux Host Runtime | The pin knows `linux-x64` and a checked Node for it, the host lays out its runtime, the lockfile filter takes glibc only, and the test that wanted the refusal now wants the layout; the Rust shell names the platform (`runtime_platform`), so the first-run screen can make a home | ✅ Done; [plan](ds-002-a-linux-host-runtime/plan.md) approved 2026-12-05, all its stories done 2026-12-06 |
| [CV-016.DS-003](ds-003-a-shell-that-behaves-on-linux/index.md) | A Shell That Behaves on Linux | Window close, paths and XDG folders, opening links and revealing files, drag and drop of attachments and the first-run assistant work on the bench, each pinned by a test where the code can say so | ✅ Done 2026-12-06; [plan](ds-003-a-shell-that-behaves-on-linux/plan.md), merged into `main` by `7e54b171` |
| [CV-016.DS-004](ds-004-a-linux-bundle-and-its-ci/index.md) | A Linux Bundle and Its CI | `tauri.linux.conf.json` narrows the bundle to the AppImage, a workflow on `ubuntu-22.04` (the AppImage's glibc floor) runs the suites and builds it, and starts the built app headless as the Windows CI starts the installer | ✅ Done 2026-12-06; [plan](ds-004-a-linux-bundle-and-its-ci/plan.md) approved the same day; the AppImage needs a setuid `fusermount`, not `libfuse2`; the workflow has not run on GitHub; merged into `main` by `0fc52475`, not pushed |
| [CV-016.DS-005](ds-005-linux-updates-and-a-release-route/index.md) | Linux Updates and a Release Route | A tagged build is signed with the updater key outside CI, published at a Linux target of the updater endpoint, and an installed app updates and keeps its Journeys; the compatibility floor knows Linux; `docs/release/linux-release.md` exists | ✅ Done 2026-12-07; selected 2026-12-06, [plan](ds-005-linux-updates-and-a-release-route/plan.md) approved the same day, RS032 (now part of RS030) opened |
| CV-016.DS-006 | Voice on Linux | A whisper.cpp build for Linux, pinned by commit and proven on a sample, a manifest entry, and the microphone permission through WebKitGTK; may follow the first release | ➡️ Became [CR378](../../refinement/rs033-voice-fixes-and-improvements/cr378-voice-on-linux.md) on 2026-12-19 |
| CV-016.DS-007 | Say What Linux Is | The preview status, the tested distributions and the known gaps are stated in the app, in the install guide and on the site, and a second desktop (Wayland) is run or declared untested | ➡️ Became [CR380](../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr380-say-what-linux-is.md) on 2026-12-19 |

DS-001 comes first because it measures the rest. DS-002 and DS-003 can run after it in either
order; DS-004 needs DS-002; DS-005 needs DS-004; DS-006 and DS-007 need DS-005 only for what they
publish.

### What DS-001 Must Prove

- The app builds from source on the bench with the prerequisites written down, from a clean clone of
  the Mint VM, so the guide is true and not remembered.
- The frontend renders on the bench's WebKitGTK, or its failures are listed, each one a CR.
- The bench's facts (distribution, session type, glibc, WebKitGTK, FUSE 2) are recorded in the story,
  so the compatibility floor is chosen from a measurement.

## Boundaries

- This capability does not edit the production Mirror checkout or the production home; Linux tests run
  in the VM, in a home made for the test.
- It does not sign anything for Linux beyond the updater key, which never enters CI.
- No release, tag, publication, push or site change is authorized by this document. Each is the
  Navigator's own word, as for the other platforms.
- The site's pages belong to another Journey.
- Core changes, if the port finds any, go through the Core's own gates and release train.

## Closure (2026-12-19)

The Navigator closed this capability: the Bar of 2026-12-05 is met and basic use on Linux works today. Two stories were left outside it and left the capability as Change Requests, [CR378](../../refinement/rs033-voice-fixes-and-improvements/cr378-voice-on-linux.md) (voice, was DS-006) and [CR380](../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr380-say-what-linux-is.md) (what Linux is, was DS-007). What the bench has not run stays open as the work of RS030.

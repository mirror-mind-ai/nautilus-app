[< Parent](../index.md)

# CV-016.DS-001.TS-2 - Build Prerequisites Proven on a Clean Clone

**Status:** ✅ Done
**Type:** Technical Story

---

## Technical Story

In order that the Linux build guide be true,
As the engineering team,
I want the system packages and toolchain needed to build Nautilus on Mint written in the setup guide and proven by following them on a clean clone of the VM,
So that nobody builds from remembered steps.

## Outcome

`docs/development/environment-setup.md`, the single canonical setup guide, holds a Linux section. A
person with a fresh Mint reaches a working `npm ci` and a Rust check by following it literally.

## Acceptance Behavior

```text
Given a clone of the Mint VM taken before any build tool was installed
When the Linux section of the guide is followed line by line, with no step from memory
Then the repository's dependencies install and the Rust shell passes a check,
  and any package or step the run needed that the guide lacked is added to the guide
  and the run is repeated on a second fresh clone with nothing to add
```

## Scope

- The starting list is the Tauri 2 documentation's Debian list (WebKitGTK 4.1 development files, a
  C toolchain, `libssl`, `librsvg2`, `libayatana-appindicator3`, `libxdo`), to be checked on the bench,
  not taken as true.
- Node.js, npm and Rust, with the versions the repository asks for.
- Whether `uv` and Pi, which the macOS guide lists, are needed to build or only to run.
- The guide stays one guide: the Linux section sits beside the macOS and Windows text, and agent
  instructions point to it without copying its commands.

## Out Of Scope

- Other distributions: Fedora, Arch and Debian itself are named untested.
- The tools that package an AppImage or a `.deb`, which belong to DS-004.
- Any change to the source to make it build.

## Validation

The Navigator, or an agent in the VM, runs the guide's Linux section on a clone the Navigator made, and
the second run needs no correction. The clone is the Navigator's act in UTM.

## Record

### Round 1, 2026-12-05, on the `Linux` VM

Run on `Linux`, not on a clone: the bench was clean of build tools, and it needs them for TS-3 anyway.
`Linux 2` stays untouched for round 2. Mint 22.3 Xfce, X11, WebKitGTK 2.52.6 after the install.

What the run needed that the guide, as first written, lacked or had wrong:

| Finding | What happened | Change to the guide |
|---------|---------------|---------------------|
| Package list broken over lines | The multi-line `apt install` with `\` did not run past its first line; only `build-essential` was installed, `git` was missing | One line, `-y` |
| `sqlite3` missing | `cv010Phase3AccountCheck` failed twice: `/usr/bin/sqlite3` not found. With the package installed, its four tests pass | `sqlite3` added to the list |
| `apt install rustup` | The distribution packages `rustup`; it was run instead of the script, then removed. The guide's route (the official script) ran | Guide says not to use the distribution package, and loads `~/.cargo/env` |
| Node 24 route | Left open in the draft. NodeSource (`setup_24.x`, then `apt install nodejs`) gave v24.23.0 and npm 11.21.3 | Route fixed in the guide |
| WebKitGTK moved | `libwebkit2gtk-4.1-0` went from 2.50.3 (TS-1) to 2.52.6 when the packages were installed | None; TS-4 measures 2.52.6 |
| `esbuild` warning | `npm install` warned that the postinstall of `esbuild@0.28.2` is not covered by `allowScripts`; `npm run build` passed regardless | None; a note, not a gap |

What ran:

| Step | Result |
|------|--------|
| `npm install` | 112 packages in 7 s; npm audit reports 6 vulnerabilities (1 moderate, 3 high, 2 critical), the same dependency tree as on macOS |
| `npm test` | 3752 passed, 4 failed, 12 skipped; 3 of 439 files failed; 189 s |
| `npm run build` | `tsc` and Vite passed; 420 modules; one chunk over 500 kB (a warning) |
| `cargo check` in `src-tauri` | Finished `dev` in 2 m 27 s, no error; 9 dead-code warnings and one unused dependency (`toml`). The paste began at "Compiling mirror-desktop", so the start of the dependency compile was not seen |

The four failures, read in the source:

| Test | Cause | Owner |
|------|-------|-------|
| `cv010Phase3AccountCheck` (2) | `sqlite3` not installed | The guide, fixed |
| `cv010HostPin`, "records the Windows Node binary's own hash" | The test builds a zip with `tar --format zip`; GNU tar does not know it, the macOS bsdtar does | The suite; DS-004 or a small CR |
| `cv013Ds003CarryState`, "copies the same when the disk cannot clone" | The test expects the first copy to be a clone; ext4 does not clone, APFS does | The suite; DS-003 or a small CR |

The warnings, read in the source: `KEYCHAIN_ACCOUNT` is used only by the macOS keychain code, and
`desktop_lifecycle_reopen_action` and its enum only by the macOS reopen event, so those are platform-gated
code seen from Linux. The others (`project_conversation_segment_manifest`, `inspect_pi_transcript_with_scope`,
`forget_prepared`, `evaluation_conflicts_with_running_application`) are reached only from tests, which
suggests the macOS check warns on them too; that was not run, so it is a reading, not a measure. The
unused `toml` dependency is not Linux's. None of this needs a change in TS-2.

Round 1 is complete: the repository's dependencies install and the Rust shell passes a check on the bench.
Round 2, on a fresh clone of `Linux 2`, follows the corrected guide and needs nothing added.

### Round 2, 2026-12-05, on a clone of `Linux 2`

The acceptance is met: the guide's Linux section, followed as written on a fresh clone, needed nothing added.
The clone ran the five blocks of the section. Block 1 (`apt`) returned 0; the versions read node v24.23.0,
npm 11.21.3, rustc and cargo 1.100.1, `pkg-config` webkit2gtk-4.1 2.52.6, git 2.43.0. `npm ls` shows the
installed dependencies. `npm test` ended with the two failures the guide predicts (host pin zip and carry
clone), and `npm run build` and `cargo check` passed. The cargo build downloaded 418 crates, so the cache was
not reused. Disk on the guest after the round: 5.0 GiB free of 20 GiB (73% used). The Mac's free space after
the round was not recorded.

[< Parent](../index.md)

# CV-016.DS-001.TS-2 - Build Prerequisites Proven on a Clean Clone

**Status:** 🟡 Candidate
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

[< Story](index.md)

# Plan - CV-016.DS-002 A Linux Host Runtime

**Status:** approved by the Navigator on 2026-12-05, as written: the official glibc Node, the glibc filter in DS-002,
the order scripts, then Rust, then the user stories, and the code reaching the VM as patches (`git format-patch`,
`git am`), with no push. The same day the refinement stream [RS029](../../../refinement/rs029-nautilus-on-linux/index.md)
was opened with one CR per story (CR328 to CR333), and the branch `cv-016-nautilus-on-linux` and its worktree
`~/.cache/nautilus-cv016` were cut from `origin/main` (`43dbda95`).

## Pull

DS-002 is pulled first because the reading of [DS-001.US-2](../ds-001-the-bench-and-a-dev-run/cv-016-ds-001-us-2-read-what-linux-costs/index.md)
found one gap behind every product-side failure: nothing in the pin, the Rust shell or the first-run screen has a
name for `linux-x64`. It is the gap that stops the app from making a Mirror, and the bar of the capability (basic
use on Linux, self update included) cannot be reached without it.

## Prepare

**What was read in the code on 2026-12-05, so the plan does not guess.**

| Fact | Where |
|------|-------|
| The pin knows three platforms | `scripts/mirror_host_pin.mjs:43`, `PLATFORMS = ["darwin-arm64", "darwin-x64", "win-x64"]` |
| The Node archive name is a rule, not a table: a zip for Windows, a `tar.gz` for the rest | `nodeArchiveName`, line 60 |
| Node's binary is `node/bin/node` on every POSIX platform | `nodeBinaryEntry`, line 78 |
| The host's platform is `process.platform-process.arch` | `hostPlatform`, line 228 |
| `bundleConfig` refuses an unknown platform, and a test asserts it for linux-x64 | line 467; `src/tests/cv010HostPin.test.mjs:315` |
| The Rust shell names three platforms | `src-tauri/src/platform.rs:75`, `runtime_platform` |
| The shell refuses with "No Mirror host runtime is pinned for ..." | `mirror_host_bridge.rs:90` |
| `readLockfile` keeps an optional package when its `os` and `cpu` match; it never reads `libc` | `mirror-host/pi-install.mjs:59` to `87` |
| The installer names the Claude Code package directly, `claude-agent-sdk-<platform>-<arch>`, so on Linux it is the glibc one | `pi-install.mjs:465` |
| The Anthropic lockfile holds four Linux packages: x64 and arm64, each glibc and musl, all at 0.3.306 | `mirror-host/anthropic/package-lock.json` |
| `bundled_resources_dir` returns the executable's folder outside macOS | `platform.rs:87`; not where an AppImage puts them, so it is DS-004's |
| Node publishes `node-v24.22.2-linux-x64.tar.gz` with sha256 `361718c444e49af2ca5a110c83ba6a8901143f23ab285ebbef0341f391f482a9` | read from `https://nodejs.org/dist/v24.22.2/SHASUMS256.txt`, the file `pin.json` already names as its source, on 2026-12-05 |

**Where the work happens.** On a branch `cv-016-nautilus-on-linux`, in a worktree under `~/.cache/` cut from
`origin/main`, as the working model of `AGENTS.md` asks. It is created only after this plan is approved. The pin
and installer suites and the Rust tests run on the Mac, in a clean environment; what only Linux can show runs on the
bench, with the Navigator pasting the output.

## The Decisions

### 1. Which Node for linux-x64

**Recommendation: the official glibc archive, `node-v24.22.2-linux-x64.tar.gz`, at the same version as the other
three, with the hash above.**

- It is the same source and the same trust as the three platforms already pinned: the hash comes from the
  `SHASUMS256.txt` that `pin.json` names, and the version is the one that keeps the FTS5 refusal.
- `nodeArchiveName` already spells its name, and the extraction and layout code already handles a POSIX `tar.gz`.
  The change is data, not code.
- The runtime stays self-contained: the app runs the Node its receipt names, never one the machine happens to have.

Rejected: `.tar.xz` (smaller, but a different name rule and an `xz` dependency for no gain this early); the musl
build (the floor is the Ubuntu base, which is glibc); Node from the distribution's packages (not the one the receipt
checks). **Risk:** the hash was read once, over HTTPS, today. TS-1 checks it again against Node's signed
`SHASUMS256.txt.asc` or a second fetch before it lands in `pin.json`.

### 2. A glibc filter in the lockfile

**Recommendation: yes, in DS-002, in `readLockfile`: an optional package that names a `libc` is kept only when it
includes `glibc`.**

- Today a Linux install would download the musl variant of Claude Code and never use it, because the installer
  names the glibc package directly. The cost is bytes and a receipt that lists a package nothing runs, not a
  failure; the size is measured on the bench in US-2.
- The pinned Node is the glibc build, so a musl package can never be the right one on this runtime. The rule is a
  constant, with no detection of the machine.
- It is small, fixture-testable on the Mac, and it is cheaper to put in while the Linux platform is first named
  than to find later in a size report.

Alternative: leave it and do it with the bundle (DS-004). It works, but it ships the waste to the first testers.

### 3. The order

**Recommendation: TS-1, TS-2, TS-3 (the scripts), then TS-4 (the Rust shell), then US-1 and US-2.**

- TS-1 to TS-3 are JavaScript, testable on the Mac without the VM, so they go while the bench is not needed, and
  the bench is used once for TS-2's real download.
- TS-4 comes after, because on the bench the first-run screen first fails on the shell's refusal and then, once
  that is fixed, on a missing runtime: both must be done before US-1 can show anything.
- US-1 (a Mirror is made and its screens are looked at) before US-2 (a turn is sent), since a turn needs a home.

Alternatives: the shell first (it is the smallest, and turns four failing tests green) or one large story. The
first buys a small win but leaves no way to prove it on the bench; the second makes a failure hard to place.

### Not asked, but needed: how the code reaches the VM

The VM clones `main` from the public repository, and the work is on a branch that is not pushed. **Recommendation:
the agent writes each change as a patch (`git format-patch`) and the Navigator pastes it in the guest with
`git am`, as the guide was pasted in DS-001. No push is needed.** The alternative is to push the branch, which makes
it public and is the Navigator's word; a privacy scan precedes any push of this repository.

## Predictions Written Before the Work

Each is in its story; these are the ones that would be a surprise if wrong.

| # | Prediction | Where it shows |
|---|------------|----------------|
| P1 | `nodeArchiveName` needs no change for linux-x64 | TS-1 |
| P2 | The Anthropic lockfile validates for linux-x64 as it is | TS-1 |
| P3 | `materialize` works the first time on the bench; the one stumble worth watching is GNU `tar` extracting the real archive | TS-2 |
| P4 | Without the libc filter nothing fails; the musl package is only downloaded and unused | TS-3, US-2 |
| P5 | After TS-4 `cargo test` on the bench fails once (the `/Volumes` test), not five times | TS-4 |
| P6 | `Create my Mirror` succeeds, and the themes and the composer look as on the Mac | US-1 |
| P7 | The file chooser, the clipboard image and the browser sign-in are where Linux may fail, owned by DS-003 | US-1, US-2 |

## Validation

The Mac, after each story, in a clean environment (`env -i PATH=... HOME="$(mktemp -d)"`): the pin and installer
suites, `npm run roadmap:check`, and `cargo test` for TS-4. The bench, by the Navigator pasting output: `materialize`,
`check` and `stage` (TS-2), `cargo test` (TS-4), the look and the turn (US-1 and US-2). A failure on the bench is
recorded where it happens, with its message, its file and its owner, and a story is not called done with a
prediction unrecorded.

## Out Of Scope

The staged runtime inside an installable file and the resources path on Linux (DS-004); the window close and the
shell's behaviours (DS-003); the updater route (DS-005); voice (DS-006); ARM64 and musl.

## What the Navigator Is Asked

1. Approve the plan, or change a decision above.
2. Say whether the code goes to the VM as patches (recommended) or by a pushed branch.
3. Say whether the stories become a refinement stream (RS029) with a CR each, as the Windows line did, or stay
   as stories on the branch. Until you say, none is created.
4. Say when to cut the branch and the worktree.

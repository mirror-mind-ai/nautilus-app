[< Parent](../index.md)

# CV-016.DS-005.US-1 - The AppImage Updates Itself on the Bench

**Status:** ✅ Done 2026-12-06, validated by the Navigator after the bench run B1 to B11. Opened by [CR354](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr354-update-the-appimage-in-place-on-the-bench.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want an installed AppImage to be offered a newer version, install it and come back as that version,
So that I see the self update of the bar of basic use work on Linux before any release.

## Outcome

A rehearsal build of version N+1, signed with a throwaway key, is served by a local server; a rehearsal build of N, started from its AppImage, is offered the update, installs it over its own file, restarts from the new file, shows N+1, and has its Mirror, Journeys and conversation. The rehearsal builds differ from the shipped one only in the updater's endpoint and key, and a test pins that.

## Acceptance Behavior

```text
Given a rehearsal AppImage of version N installed in a folder the person can write
When a local server offers N+1 signed with the rehearsal key and the person accepts
Then the file is replaced in place, the app restarts from it as N+1,
  and the Mirror, the Journeys and the conversation are there
```

## Tests First

- A test that the rehearsal overlay differs from the user channel's updater config only in the endpoint and the public key, and that no real key is read.
- Otherwise the story is the Navigator's observation, step by step (P1, P2, P3 of the plan, and P6 for `--appimage-extract-and-run`).

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The updater replaces the file `APPIMAGE` names and `relaunch()` restarts that path, so the new version should start from the new file; the bench confirms it.
- The old mount may stay until the old process leaves; a child of the old app still running from it would be seen in `ps`.
- Whether the update works in `--appimage-extract-and-run` is not known.

## Out Of Scope

- The real endpoint, the real key and any publication; the refusals (US-2).

## Validation

The Navigator's observation, with the file's digest before and after and the version shown.

## The Rehearsal Build (2026-12-06)

The updater config of the shipped build holds the real endpoint and the real public key, so the proof needs a build of its own. `scripts/linux_update_rehearsal.mjs` makes a key for the rehearsal (never the real one: the module does not read it) and two overlays, `overlay-1.json` (version `0.4.0-rehearsal.1`) and `overlay-2.json` (`0.4.0-rehearsal.2`). Each changes the updater's endpoint to the machine's loopback, its public key to the rehearsal's, and allows plain HTTP to the loopback, and nothing else; a test pins that against the shipped config, and that the shipped config still forbids plain HTTP. A small server (`serve`) offers `rehearsal.2` to `rehearsal.1` and answers "no update" (204) to `rehearsal.2`. The code is on the branch (`352fab39`-equivalent on the bench's clone) with 10 tests, seen failing first.

## Expectations Written Before the Run (2026-12-06)

**The journey and what makes it pass.** A person has the AppImage in a folder they can write, the Mirror and a conversation in it; they ask for updates, accept, and the app comes back as the new version with the work intact. It passes only if **every** line of the acceptance below is observed; "the app restarted" is not enough, because a restart from the old file would look the same.

**The bench.** The Linux Mint VM, clone at `~/nautilus-app` with the patch of this story applied. The home is a copy of the US-1 one (`~/appimage-home`, with its Mirror, provider and conversation) so that a turn already exists to be kept. Two builds of the AppImage, one per overlay; a server in a second terminal.

| # | Step | Expected | What would refute it |
|---|------|----------|----------------------|
| B1 | Apply the patch; run the three test files on the VM; `df -h /` | Tests green on Linux as on the Mac; at least 3 GB free | A test red on Linux (the signer, the server or a path); less than 3 GB free |
| B2 | `init` | `rehearsal.key`, its `.pub`, `overlay-1.json` and `overlay-2.json`, the overlays carrying the public key only | The CLI failing to make a key on the bench |
| B3 | Build version 1 with `overlay-1.json`; keep the file | `Nautilus for Mirror_0.4.0-rehearsal.1_amd64.AppImage`, about 127 MB, 10 to 15 minutes | The build refusing a version that is not a release, or the overlay not being merged (the file name shows the version it took) |
| B4 | Build version 2 with `overlay-2.json`; keep it | `..._0.4.0-rehearsal.2_amd64.AppImage`, faster than B3 (the dependencies are compiled) | The two files with the same version in their names |
| B5 | `stage` and `serve` | The staged file signed by the rehearsal key; the server prints its address | A signature that does not verify |
| B6 | Put version 1 at `~/rehearsal/app/nautilus.AppImage`, make the home from a copy, note the file's SHA-256 | The first-run screen is not shown: the Mirror and the conversation are there | The Mirror missing in the copied home |
| B7 | Start it; Settings, Check for updates | The panel says `rehearsal.2` is available; the server prints the poll `GET /linux/0.4.0-rehearsal.1/latest.json -> 200` | "Up to date" (the polled URL or the key is wrong), or an error about the transport (plain HTTP not allowed) |
| B8 | Update | A progress message, then the app closes and opens again; the server prints the download of the artifact | An error naming the signature, the temporary folder or the file; the app staying open |
| B9 | After the restart: the file's SHA-256, the version the app shows, `ps`, the conversation | The file at the same path has the SHA-256 of the staged `rehearsal.2`; the app shows `0.4.0-rehearsal.2`; the process runs from a **new** `/tmp/.mount_...`; the conversation and the Mirror are there; no process of the old mount; no `tauri_current_app*` folder left in `/tmp` | The old SHA-256 (nothing replaced), a version still `rehearsal.1` (restarted from the old mount), a process from the old mount, a backup left behind |
| B10 | Poll again from the new version | The server prints `-> 204`; the panel says up to date | An offer of the same version again |
| B11 | The same from `--appimage-extract-and-run` (the file put back as version 1) | Either the update works the same way, or it does not and the way it fails is written down (P6) | Unknown by design |

**What the reading of the code predicts** (stated before the run, to be confirmed or refuted): the replacement writes over the file `APPIMAGE` names; `relaunch()` starts that path; the release reading is absent from the rehearsal manifest and the panel copes with that; the Update button is enabled only when no turn is running; the old mount goes away when the old process exits.

## Record of the Bench Run, 2026-12-06 (B1 to B10)

| # | Result | Evidence |
|---|--------|----------|
| B1 | **Confirmed** | The patch applied (three commits); the three test files passed on Linux, 37 tests; 7.7 GB free |
| B2 | **Confirmed** | `init` wrote `rehearsal.key`, `rehearsal.key.pub`, `overlay-1.json` and `overlay-2.json` (each with the public key). The private key file is `-rw-rw-r--` (the Tauri CLI's default), harmless for a throwaway key |
| B3 | **Confirmed, faster than predicted** | `Nautilus for Mirror_0.4.0-rehearsal.1_amd64.AppImage`, 133020152 bytes, in **5 min 34 s** (the prediction was 10 to 15; the earlier build's cache served). The bundler patched the binary with the bundle type `appimage`, which the updater reads to know how to replace itself |
| B4 | **Confirmed** | `..._0.4.0-rehearsal.2_amd64.AppImage` in 5 min 10 s, the same size to the byte (only the version's characters change) and a different SHA-256 (`7aed9351...` against `904186c2...`) |
| B5 | **Confirmed** | `stage` signed it with the rehearsal key `D58560E5F46D2703` and verified the signature; the manifest names the loopback artifact; the server answered `200` to version 1 and `204` to version 2 |
| B6 | **Refuted in part, with a cause** | The copy of the home (`cp -a ~/appimage-home ~/rehearsal-home`) opened the Mirror but **not its conversation**: `runtime_read_failed (Mirror reconciliation session is outside the allowed Pi sessions roots)`. The state records absolute paths into the home it was made in, so **a home copied to another folder does not load its conversations**. The message is legible and nothing was altered. A bench finding with no CR (a home is not meant to be copied by hand); the run went on with `~/appimage-home` itself and the copy was removed. A first start with a wrong `HOME` (`$HOME/..` is `/home`) ended by itself with exit 101 and left nothing |
| B7 | **Confirmed** | Version 1 opened on `~/appimage-home` with its Journey and conversation. It polled on start (`GET /linux/0.4.0-rehearsal.1/latest.json -> 200`, the arrow beside the version) and again on **Check for updates**; the panel said **"Version 0.4.0-rehearsal.2 is available."** with an **Update** button and "What's New details are unavailable for this release" (the rehearsal manifest has no release reading, as predicted). Plain HTTP to the loopback was accepted. The header shows `0.4.0-r1` because `displayMirrorDesktopVersion` shortens a prerelease label to its first letter and number (`alpha.36` reads `a36`), not a fault |
| B8 | **Confirmed** | The panel showed "Downloading verified update" and "Installing update"; no error; the app closed and opened again by itself. The server: the poll `-> 200` at 01:08:48, the artifact `-> 200` at 01:08:52, and at 01:08:58 a poll **from `0.4.0-rehearsal.2`** `-> 204` |
| B9 | **Confirmed, with a finding** | Before: SHA-256 `7aed9351...`, the app from `/tmp/.mount_nautilgNinLC`, no updater leftovers, one file. After: the file at the same path has `904186c2...` (version 2's), is still executable, was written at 22:08:56; the app runs from a **new** mount (`.mount_nautilaiIDPm`) with the Mirror host a child of it; no `tauri_current_app*` folder left; the header reads `0.4.0-r2`, no arrow; **the same conversation is there**. **Finding:** the process of version 1 (`./nautilus.AppImage`, parent 1) and its mount `.mount_nautilgNinLC` **stayed alive** after the restart. `fuser` showed the **new** AppImage process holding an open file on the old mount, and `/proc/<pid>/fd` showed descriptor **1023 -> the old mount's folder**: the new app was started by the old one and inherited a descriptor the AppImage runtime keeps on its own mount. **Bounded:** after the app was closed, no process and no mount of either version remained. So an update leaves, for the rest of that session, one extra read-only mount and one idle process, and nothing afterwards; a second update in the same session would add one more |
| B10 | **Confirmed** | After the restart the polled URL was `linux/0.4.0-rehearsal.2/latest.json -> 204`, and the panel no longer offered an update |

**What this proves and does not.** The mechanism works on the bench in the mounted mode: the file is offered, its signature verified, the file replaced where it lives, and the app comes back as the new version with its Journeys and conversation. It does not prove the shipped build's configuration (the rehearsal differs in the updater's endpoint and key) and it was run once, on one machine, with the file in a folder the person owns.

**The finding's owner:** a small note, no CR yet. Whether to close the inherited descriptor when the app relaunches (a `FD_CLOEXEC` on descriptor 1023 cannot be set by the app, which does not own it, but a relaunch that closes the descriptors above 2 would) is a decision for the Navigator, since the cost is an idle process and a mount for one session.


## B11, the same update from `--appimage-extract-and-run` (2026-12-06)

The file was put back as version 1 (`7aed9351...`), the extraction folders were removed, and version 1 was started with `--appimage-extract-and-run`. **Confirmed:** the panel offered `rehearsal.2`; "Downloading verified update" and "Installing update" ran with no error; the app closed and opened again by itself; the server saw the poll `-> 200` (01:21:41), the artifact `-> 200` (01:21:45) and then a poll from **`0.4.0-rehearsal.2` `-> 204`** (01:21:50). Afterwards the file at the same path has the SHA-256 of version 2 (`904186c2...`), the header reads `0.4.0-r2`, the conversation is there, and no `tauri_current_app*` folder is left.

**What the second look found:**

- **The restarted app is in the mounted mode.** Its process runs from a `/tmp/.mount_nautilLaAGfM` mount, with its Mirror host a child of it. The relaunch starts the AppImage's path (`APPIMAGE`) with no `--appimage-extract-and-run`, so the new version runs the normal way. On this machine that works because FUSE works. **On a machine without the mount helper, the update would install and the restart would be refused** with the runtime's FUSE message (CR350, F12), which a person who started the app from a menu would not see: the app would close and not reopen. This was **not run** without the helper, so it is an inference from the two measures, not an observation.
- **The extraction folder stays.** `/tmp/appimage_extracted_04bd631eb67274923a32c31ff579652b` is 406 MB and was not removed when the old app was replaced; no process of the old app remains (unlike the mounted case, where the old mount was held for the session).
- **What to say in the release notes (DS-005.TS-3).** The alternative for a machine without the mount helper should be named as the **variable `APPIMAGE_EXTRACT_AND_RUN=1`**, not the flag: a variable is inherited by the restarted app, so the restart extracts too, and the flag is not. That is a prediction from how processes inherit the environment, and a step (B12) would show it.

**What is not yet shown:** B12, the update and the restart on a machine without a setuid `fusermount`, with the variable and with the flag.

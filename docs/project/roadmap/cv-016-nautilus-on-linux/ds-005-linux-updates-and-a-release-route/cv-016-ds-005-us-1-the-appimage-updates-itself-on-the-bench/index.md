[< Parent](../index.md)

# CV-016.DS-005.US-1 - The AppImage Updates Itself on the Bench

**Status:** 🔵 In progress. Opened by [CR354](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr354-update-the-appimage-in-place-on-the-bench.md) on 2026-12-06.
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

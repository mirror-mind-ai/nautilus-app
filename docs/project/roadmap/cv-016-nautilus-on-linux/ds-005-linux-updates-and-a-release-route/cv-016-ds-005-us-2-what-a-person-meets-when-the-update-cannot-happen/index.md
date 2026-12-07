[< Parent](../index.md)

# CV-016.DS-005.US-2 - What a Person Meets When the Update Cannot Happen

**Status:** ✅ Done 2026-12-07, validated by the Navigator after the bench run R1 to R7. Its finding is [CR357](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr357-say-why-a-linux-update-could-not-be-installed.md), captured. Opened by [CR355](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr355-see-the-refusals-of-the-linux-update.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to see the update refused for the reasons it can be refused,
So that a person is told what happened and the AppImage they have still starts.

## Outcome

On the bench: an update signed by another key, an AppImage in a folder the person cannot write, and an interrupted download each end with the old AppImage intact and starting, and what the app says is written down, with whether a person could act on it.

## Acceptance Behavior

```text
Given an AppImage that cannot be updated for one of the three reasons
When the update is accepted
Then the app says why in words a person can act on, and the old AppImage is intact and starts
```

## Tests First

- No automated test unless the run finds a message the code can pin; then a test first, as in the earlier user stories.
- The observations are P4 and P5 of the plan.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- A signature of another key is refused by the plugin before anything is written.
- A folder the person cannot write fails at the replacement; the old file is moved back or never moved.
- What the app shows for each is not known; it is the point of the story.

## Out Of Scope

- Fixing a message that is unclear: it becomes its own CR.

## Validation

The Navigator's observation, with the exact text each refusal shows.

## Expectations Written Before the Run (2026-12-06)

**The risk and what passes.** A person accepts an update that cannot complete. What matters is not that it fails (it must), but that **the AppImage they had is still there, still starts, and the app says something they can act on**. A refusal that leaves a half-written file, or closes the app with no word, fails the story even if the reason was right. Four scenarios, one at a time, on the rehearsal of US-1 (`~/rehearsal`, the server in its own terminal, `~/appimage-home` as the home), the file put back as version 1 (`7aed9351...`) before each.

The rehearsal learned two options for this story (10 tests in all, two new ones seen failing first): `stage --wrong-key` signs version 2 with a key the build does not trust, and `serve --interrupt BYTES` announces the whole file and cuts the connection after that many bytes.

| # | Scenario | Setup | Expected | What would refute it |
|---|----------|-------|----------|----------------------|
| R1 | The patch | Apply it; the rehearsal tests | 12 tests green on Linux, as on the Mac | A red test |
| R2 | A signature of another key | `stage --wrong-key`; version 1 asks and Update is pressed | The panel reports an error that names the signature or the verification; the app stays open and usable as version 1; the file's SHA-256 is still `7aed9351...`; no `tauri_current_app*` left; the server saw the artifact downloaded | The file replaced; the app restarted; an error that says nothing about why |
| R3 | A folder the person cannot write | Put version 1 in a folder with `chmod a-w`; stage the right signature; update | The panel reports an error (permission denied, or the replacement refused); the file is intact and still starts; the app stays open | A half-replaced file; an app that closes with no word |
| R4 | An interrupted download | `serve --interrupt 20000000`; update | The panel reports an error from the download, before anything is installed; the file is intact | A truncated file installed; a hang with no end |
| R5 | No mount helper, the variable | `chmod u-s` on `fusermount3`; start version 1 with `APPIMAGE_EXTRACT_AND_RUN=1`; update | The update installs and the **restart works**, running from an extraction folder (`/tmp/appimage_extracted_*`) because the variable is inherited | A restart that fails, so the variable is not a way out |
| R6 | No mount helper, the flag | The same with `--appimage-extract-and-run` | The update installs and the **restart is refused** (the app closes and does not reopen); the runtime's FUSE message is in the log | A restart that works, which would make the variable unnecessary |
| R7 | After R5 and R6 | `chmod u+s` back; the file put back as version 1; the home's conversation | The machine is as it was; the conversation is there | The bit not restored |

**What the reading of the code predicts** (before the run): the plugin verifies the signature of the downloaded bytes before it touches the AppImage, so R2 changes nothing; the replacement begins by moving the running file into a temporary folder, which a folder without write permission refuses, so R3 fails before anything is written; the download is read whole before it is verified, so R4 ends in a read error; the relaunch inherits the environment, so R5 restarts and R6 does not. What the panel says in each case is not known.

## Record of the Bench Run, 2026-12-06 and 07 (R1 to R7)

| # | Result | Evidence |
|---|--------|----------|
| R1 | **Confirmed** | The patch applied; the 12 rehearsal tests passed on Linux |
| R2 | **Confirmed, and the message is the good one** | With version 2 signed by another key (`DCFA82A9919D92DA`), the panel offered it and, on **Update**, said **"The signature was created with a different key than the one provided"**; the app stayed open; the server saw the artifact downloaded; the file's SHA-256 stayed `7aed9351...` (version 1), one file in the folder, no `tauri_current_app*` left |
| R3 | **Confirmed in behavior, refuted in the message** | With version 1 in a folder with `chmod a-w` (`dr-xr-xr-x`), the artifact was downloaded whole (133 MB) and **then** the panel said **"Permission denied (os error 13)"**: the file was intact (`7aed9351...`), still one file, no leftovers, the app open. The text names neither the folder nor what to do |
| R4 | **Confirmed in behavior, refuted in the message** | With the connection cut after 20 MB of 133 MB, the panel said **"error decoding response body"**; the app stayed open and did not hang; the file was intact, no leftovers. The text does not say the download was interrupted |
| R5 | **Confirmed** | With the setuid bit off `fusermount3` and the **variable** `APPIMAGE_EXTRACT_AND_RUN=1`: the update installed and **the app restarted as version 2**; its environment holds the variable (inherited), `APPDIR` is `/tmp/appimage_extracted_11e8...`, no `/tmp/.mount_*` exists; the file is version 2's (`904186c2...`); the header reads `0.4.0-r2`; the conversation is there. The extraction of version 1 stayed in `/tmp` (406 MB each) |
| R6 | **Confirmed** | The same with the **flag** `--appimage-extract-and-run` and no variable: the update installed (file `904186c2...`), the app **closed and did not reopen**, the server saw no poll from version 2, no process remained, and the log holds the runtime's refusal (`No suitable fusermount binary found on the $PATH ... Cannot mount AppImage`). The person sees the app close and nothing else |
| R7 | **Confirmed** | `fusermount3` is `-rwsr-xr-x` again, the folder `ro` writable again, version 1 back (`7aed9351...`), no extraction, no mount, no process; the rehearsal server stopped |

**What the story proves.** The updater refuses the dangerous cases and leaves the AppImage the person had intact and startable: a signature of another key, a folder it cannot write, a cut download, each with the file unchanged, no half-written file and the app still open. The prediction that the replacement is refused before anything is written held. **What it does not do is say why in words a person can act on** in two of the three cases, and in the fourth (no mount helper) it says nothing at all.

**Findings, each with its owner:**

| Finding | Owner |
|---|---|
| The permission refusal reads "Permission denied (os error 13)" and comes **after** the whole download | A proposed CR: say that the folder of the AppImage cannot be written and where to move it; check the folder before downloading |
| The cut download reads "error decoding response body" | The same proposed CR: say that the download was interrupted and that nothing was changed |
| After the update the restart of a machine without the mount helper is refused silently if the app was started with the **flag**; it works if it was started with the **variable** | DS-005.TS-3: the release notes and the guide name the variable, not the flag, as the alternative; the same proposed CR may make the restart failure visible (a message before closing, or restarting with the extraction mode the app was started in) |
| The old mount and its process stay until the app is closed (US-1) and an extraction folder of 406 MB stays in `/tmp` after an update in the extraction mode | A note, no CR, with the decision of US-1 |

**What was not tested:** a folder that is writable but on another filesystem than `/tmp` (the plugin falls back to the cache folder and then to the AppImage's own folder, which is always on the same one), a disk full during the write, and an update interrupted by a power cut after the replacement began (the plugin moves the old file back only on a failed write, not on a crash).

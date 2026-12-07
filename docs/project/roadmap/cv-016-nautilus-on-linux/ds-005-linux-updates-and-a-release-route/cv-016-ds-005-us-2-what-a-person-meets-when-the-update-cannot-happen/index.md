[< Parent](../index.md)

# CV-016.DS-005.US-2 - What a Person Meets When the Update Cannot Happen

**Status:** 🔵 In progress. Opened by [CR355](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr355-see-the-refusals-of-the-linux-update.md) on 2026-12-06.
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

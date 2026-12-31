[< CV-021](../index.md)

# CV-021.DS-001 - Measure the Windows Questions

**Status:** 🟡 Planned. Written on 2026-12-31; nothing has been run. The measurements need the Navigator's Windows VM.

---

## Outcome

Each Windows question that [CR444](../../../refinement/rs047-back-to-mirror-desktop/cr444-back-to-mirror-desktop.md) left open has an answer, written in this story from what the VM showed, so that the next Delivery Stories are planned on facts. Nothing is built for production and nothing is published.

## The Rules Of This Measurement

- The VM is returned to a snapshot before each probe that installs or carries; the snapshot's name is written in the record.
- The Mirror home is a throwaway one, created for the probe in a folder of the VM and passed explicitly. No person's home, key or sign-in is used.
- Installers come from what already exists: the published `nautilus-latest-setup.exe`, and the Dev installer (`Nautilus for Mirror Dev`, `ai.mirrormind.nautilus.dev`), which `windows.yml` builds and smokes. A test installer built from this repository by `docs/windows/manual-build.md` is allowed; it is never signed for update, never published and never sent to a person.
- The probes read and observe. A probe that has to change something says what, before it does.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| TS-1 | Side by side or in place | Technical | After the Dev installer is installed over the published one, the record shows the uninstall keys under `HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall`, the install folders, the Start menu shortcuts and whether both apps open. The Dev app already differs from the published one in product name and identifier, as the new app will | 🟡 Planned |
| TS-2 | What the installer's hook touches | Technical | `src-tauri/windows/installer-hooks.nsh` ends the Node processes that run from its own install folder. Whether a second install folder leaves the first app's processes alone is seen with both running | 🟡 Planned |
| TS-3 | Where the state and the sign-ins live | Technical | The record lists what `%APPDATA%\ai.mirrormind.nautilus` and `%LOCALAPPDATA%\ai.mirrormind.nautilus` hold after a first run, whether Pi's and the Claude provider's sign-ins are files there or in the Credential Manager (`cmdkey /list`), and what a copy of the folder loses | 🟡 Planned |
| TS-4 | The paths written inside the state | Technical | A carried throwaway home is read for the absolute paths in `piSessionFile` and `sessionFile`: their slashes, drive letter and case, and the segment receipts that hash files the carry changed | 🟡 Planned |
| TS-5 | How a carry runs on Windows | Technical | The record says what `carry_03_state.mjs` needs to run there: the copy without cloning and its cost in size and time, the check that the app is closed, which Node runs it, and whether the key file keeps its owner-only rights after a copy | 🟡 Planned |
| TS-6 | What the updater does across a name | Technical | With the app's self-update test configuration (`src-tauri/tauri.self-update.test.conf.json`) and a manifest served from the VM, an installed app is offered an installer of another product name and identifier, and the record says what it installs, what it replaces and what it relaunches | 🟡 Planned |
| TS-7 | What the system says of a new binary | Technical | An installer of another name is run on a clean VM and the record keeps what SmartScreen and Smart App Control said (CR317), and what the person must be told | 🟡 Planned |

## Known Before Measuring (read from the code on 2026-12-31, not run)

- The OpenRouter key is an owner-only file, `openrouter-key.secret`, in the app-data folder on every platform (CR180); the macOS Keychain only holds a key carried from an older version. On Windows it should therefore travel with the folder; whether the copy keeps its owner-only rights is TS-5.
- The installer's hook ends only the Node processes whose path is under its own install folder, so a second install folder should not disturb the first app. That is TS-2 to confirm.
- The Dev installer already installs under another product name and identifier than the published one, so TS-1 needs no code.

## Done Condition

The Navigator has read the record, which answers TS-1 to TS-7 (or says that one could not be answered, and why), and says which Delivery Story opens next. The throwaway homes and the VM snapshots stay with the Navigator; nothing from the VM reaches `main` but the record.

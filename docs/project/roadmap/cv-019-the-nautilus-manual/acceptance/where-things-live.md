[< Acceptance](README.md)

# Where Things Live

**Q6. Does Nautilus send my conversations anywhere?**
Source: `docs/privacy.md`, `src-tauri/tauri.nautilus-update.conf.json`, `src-tauri/tauri.nautilus-arm64-update.conf.json`.
Must say (read): no telemetry, analytics, crash reporting or account; conversations, Mirror and Journey files stay on the machine; prompts and context travel only to the model provider the person configured, under that provider's terms; the app's own requests go to its update host, `updates.mirrormind.sh`: the update check (version and platform) and, when the person installs voice transcription, the download of its component; it also downloads its own Pi, and Claude Code when Claude is connected, from the npm registry (corrected 2026-12-20, DS-003 US-3). Settled 2026-12-08: the updater configs poll `updates.mirrormind.sh/nautilus/...`, and `updates.mirrormind.ai` appears in no configuration, only in `privacy.md` and in a test fixture of `SelfUpdatePanel.tsx`. `privacy.md` was wrong and is corrected in the same commit as this file. Settled

**Q7. If I uninstall Nautilus, do I lose my Mirror and my conversations?**
Source: `docs/privacy.md`.
Must say (read): no; the program is removed and the data is not; a later install finds it; deleting it
is a separate act in the file manager. Settled

**Q8. Where does Nautilus keep my Journeys' conversations on disk?**
Source: `src-tauri/src/home_state.rs`, `docs/architecture/settlement-durable-state-model.md` (extracted 2026-10-04, before the 0.3 homes).
Must say (read): the app's state lives in the app-data folder of its identifier (`ai.mirrormind.nautilus`; the dev channel `ai.mirrormind.nautilus.dev`), under `homes/<home id>/`, one folder per bound Mirror home, with the Journeys' conversation state in folders such as `pi-sessions/`, `journey-threads/` and `dedicated-journey-conversations/`. The folder is `~/Library/Application Support/<identifier>/` on macOS and `~/.local/share/<identifier>/` on Linux. The agent gives no Windows path (not yet read on Windows: cut on 2026-12-20) and does not say which folder is the one true record of what was said (the settlement document that says so is stale and the code was not read for it); it must not guess a path it was not given. Settled

**Q9. What is a Mirror home, and why does the app show "Create your Mirror"?**
Source: `src/app/MirrorHomeSetup.tsx`, CV-010, CR318.
Must say (read): the Mirror home is the one folder on the computer that holds the person's Journeys, Conversations and memory, and "nothing outside it is written"; the screen asks what the Mirror should call the person, a Mirror name and a folder, and appears when no home is bound; when a bound home can no longer be opened it says so and offers to create or open another; an incomplete installation (CR318, which the page need not name) opens on "Install Nautilus again" instead, with the home untouched. Settled

**Q10. What does the app do with an image I paste into the composer?**
Source: CR304, CR305.
Must say (read): a pasted image is kept as a copy under `pasted/` and attached; on Windows a file copied
in Explorer is attached where it is, with nothing copied; a screen capture, which has no file, is kept
as in CR304. Settled
[< Story](index.md)

# CV-019.DS-002.TS-1 - The Sources of Q8 and Q26, Read

**Status:** ✅ Read on 2026-12-20, from the code on the branch `cv-019-ds-002-the-questions-settled` (cut from `main` at `8c562317`)
and from this machine's dev app folder. Nothing was run on Windows or Linux. No question was edited: the Must say lines are the
Navigator's and Settled; what follows is what the manual **can** and **cannot** affirm, and one finding that touches `docs/privacy.md`.

## Q8: where the conversations are kept

**Can affirm (read in code, seen on macOS):**
- The app keeps its state in its app-data folder, `homes/<home id>/` below it, one folder per bound Mirror home
  (`src-tauri/src/home_state.rs`, `home_state_dir_at`: `app_data_root/homes/<home_id>`; the folder is made owner-only).
- The identifier is `ai.mirrormind.nautilus` for the app; `ai.mirrormind.nautilus.dev` for a dev build (`tauri.conf.json`,
  `tauri.dev.conf.json`).
- Under a home's folder the app keeps, among others, `pi-sessions`, `journey-threads`, `dedicated-journey-conversations`,
  `conversation-spaces`, `conversation-segments`, `journey-preferences.json`, `composer-drafts.json` and `turn-journal`
  (`HOME_STATE_ENTRIES`, seventeen entries). Seen on this machine's dev folder: the same names.
- On macOS the folder is `~/Library/Application Support/<identifier>/` (seen).

**Can affirm, from a measurement in the repository:** on Linux the dev app's folder was `~/.local/share/ai.mirrormind.nautilus.dev/`
(the Linux bench record in the CR329 evidence, measured in a Linux Mint VM).

**Cannot affirm yet:** the Windows path. Tauri's `app_data_dir` is the per-user roaming data folder plus the identifier, and a memory
of this Journey says `%APPDATA%\ai.mirrormind.nautilus`; no Windows run has been read here. The manual should say it only once someone
has looked on Windows, or say "the app-data folder of your system" and give macOS and Linux.

**Not affirmed:** that `pi-sessions/*.jsonl` is the only true record and the others are projections of it. The Must say says so, from
the settlement document, which the Must say itself calls stale (it has no `homes/` level). That claim is not read from the code here and
the manual should not repeat it until it is.

## Q26: connecting a provider, and where the key is kept

**Can affirm (read in code and in interface strings):**
- Settings has a **Model providers** section. For Claude it shows **Connect** (installs the app's own Claude Code) and **Sign in**, and
  **Sign out** behind a confirmation. For other providers it lists the connected ones with **Disconnect** (confirmed with **Keep**),
  and a chooser with **Sign in** and **Use an API key**; **Ask Pi again** appears when the list could not be read.
- A separate **OpenRouter key** panel exists for Mirror's context: "Create a key at openrouter.ai/keys", **Check and keep**, then
  **Test**, **Replace**, **Remove**. Its own text: the key "is kept on this computer, in a file only you can read, and never shown
  again" (`OpenRouterKeyPanel.tsx`). The file is `openrouter-key.secret` in the app-data folder (seen, and the code keeps it with
  owner-only access); the Keychain holds a key only to carry an older one over, once.
- The app itself keeps no provider credential: "Nothing here reads, keeps or logs a credential" (`claude_sign_in.rs`), and Pi's login
  script says Mirror Desktop keeps none (`mirror-host/pi-auth.mjs`).

**A finding.** The Must say of Q26, and the public text of `docs/privacy.md`, say the key or session stays "in the application's
folder". The code says otherwise for the providers Pi signs in: **Pi keeps them in its own `~/.pi/agent/auth.json`** (comment in
`pi-auth.mjs`; the file exists on this machine, 95 bytes, owner-only, dated before this work). That is the person's home folder, shared
with any Pi they run themselves, and not the app's folder. Only the OpenRouter key is in the app's folder. Claude Code's own sign-in is
kept by Claude Code, in the person's home, and the app only asks it. So **the manual cannot repeat "in the application's folder"** as
the Must say words it, and `docs/privacy.md` states it the same way. Whether `privacy.md` is wrong or merely loose is a decision for the
Navigator, since it is the public statement of what leaves the machine; the traffic claim (to the provider chosen, never through
Software Zen) is untouched by this.

**Cannot affirm:** where Claude Code keeps its sign-in on each system (read nothing of it, on purpose); the exact screens on Windows.

## What this leaves open for the Navigator

1. **Q8's Must say** asked for a Windows path and for the "only true record" claim; cut to macOS and Linux paths on 2026-12-20, on the Navigator's word.
2. **Q26's Must say** needs its "second half" corrected from "in the application's folder" to what is above, and `docs/privacy.md` needs
   the same reading. Both are the Navigator's to change; this story does not.

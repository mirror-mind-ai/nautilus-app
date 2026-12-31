[< RS047](index.md)

# CR444: Back to Mirror Desktop, the name and the coordinates

**Status:** captured 2026-12-31, validated by the Navigator the same day. Not started
**Difficulty (estimated):** large: the visible name is cheap, but the identifier, the app-data folder and the update channel move installed apps, and Windows has not been measured
**Driver:** Navigator
**Delivery:** [CV-021.DS-001](../../roadmap/cv-021-back-to-mirror-desktop/ds-001-measure-the-windows-questions/index.md) measures the Windows questions; the rest is drafted in CV-021 and not opened. The capture was validated by the Navigator on 2026-12-31, and the CR stays `captured` as the record of the inventory until he says it is promoted to CV-021
**Manual:** none yet, because nothing changes in the app by this capture. The build will change most pages of `docs/manual/` (the app's name is in them), their Portuguese pair and `docs/manual/index.md`, in the same commits as the behavior
**Requested:** by the Navigator on 2026-12-31, after an exploration of the rebranding in this Journey

## Friction

The app is Nautilus for Mirror since CV-013 (2026-11-04). The Navigator's reading is now that it is the desktop face of the Mirror, and that having two names for one thing hurts the Mirror's marketing. The name has to go back to Mirror Desktop, and the earlier decision (keep the machine coordinates, rename only what is seen) no longer holds, because the Navigator wants the coordinates moved too: the installations are few and known by name.

## Decisions Of The Navigator (2026-12-31)

- **The reading changed.** The app is Mirror Desktop again. Nautilus remains the family of `nautilus-framework` and `nautilus-protocol`.
- **The coordinates move by a carry script, done live.** There are 4 or 5 installations of people the Navigator knows, all on Windows, and two Intel Macs (the Navigator's and Veronica's). Nobody uses Linux. The Navigator does the carry with each person, in their presence.
- **No notice built into the app.** An app that finds the old folder and says so is not worth building for seven machines.
- **The Journey id stays `mirror-desktop`.** It already matches the name; the folder `nautilus-app` and the repository name are separate questions below.

## Inventory: What Changes

What a person sees:

- the product name in the window, the Dock, Finder, the Start menu and the installer, and the DMG, installer and updater artifact names (`productName` and `bundleName` in `src-tauri/tauri*.conf.json` and `scripts/release_line.mjs`);
- the Dev and Eval variants ("Nautilus for Mirror Dev", "Nautilus for Mirror Eval");
- the manual in `docs/manual/` and `docs/manual/pt-BR/`, the skill the agent reads, `docs/releases/` from the next note on, and the first-run texts;
- the provider sign-in page that names the app (CR264 set it to Nautilus; the host's `agentName` in `mirror-host/pi-auth.mjs` follows the name);
- the family icon: the app's icon is the Nautilus spiral shared with the framework and the protocol, and the app needs its own identity if the family keeps the spiral;
- the sites: `nautilus.mirrormind.sh` (CV-013.DS-006), the Mirror site's download links (`nautilus-latest*` aliases) and its install guides, which belong to another Journey's repository.

Machine coordinates:

- the bundle identifier `ai.mirrormind.nautilus` (dev `.dev`), named in `src-tauri/tauri*.conf.json`, `scripts/release_line.mjs`, `scripts/mirror_desktop_channel.mjs`, the CI workflows (`verify_macos_bundle`, `windows_install_smoke`) and `src-tauri/src/mirror_deletion.rs`;
- the app-data folder that follows the identifier;
- the update channel `https://updates.mirrormind.sh/nautilus/...` named in `src-tauri/tauri.nautilus-update.conf.json`, and the release line in `scripts/release_line.mjs`, which is the only place the guard reads (a line holds one identifier, one product name and one base URL);
- `scripts/carry_03_state.mjs`, which carries a folder from one identifier to another but names the apps it recognizes by their macOS bundle paths.

What does not move: the Mirror home (`~/.mirror-minds/...`), which lives outside the app-data folder and is only re-bound; the Journey id `mirror-desktop`; the history (CV-013, release notes and evidence records keep the name they were written under).

## The New Identifier Cannot Be Reused

`ai.mirrormind.desktop` belongs to the 0.2 line and `ai.mirrormind.desktop.ts` to the 0.3 line (both in `RELEASE_LINES`). `Mirror Desktop TS.app` is still installed on the Navigator's Mac as the way back, with its data folder. An app that reused either identifier would open on top of that folder. The new identifier, the new release line and the new channel path are to be chosen; a name that collides with the old channels' path (`/mirror-desktop/alpha`, `/mirror-desktop/ts`) would also be offered to apps that must not receive it, which is what the release guard exists to prevent.

## What Is Kept Answering

The channel `updates.mirrormind.sh/nautilus/` keeps answering, so that an installed app that is not reached live is not left mute. The site's `nautilus-latest*` links point to the new installers. The 0.4 line stays in `RELEASE_LINES` so the guard can refuse cross-publication, as the 0.3 line did.

## Open Questions: Windows

None of these has been measured. The Navigator has a Windows VM to measure them in.

- **Side by side or in place.** The installer is NSIS, per user. Its uninstall key is `HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\<product name>` and the shortcut is named after the product (`scripts/windows_install_smoke.ps1`). A new product name and identifier should install beside the old one and not replace it. To confirm, with `windows/installer-hooks.nsh` read for anything that assumes the old name.
- **What the updater does across the name.** The updater runs the installer quietly (`installMode: quiet`). Whether an update offered on the old channel, pointing at the new installer, installs the new app beside the old one, replaces nothing, or relaunches the old one.
- **Where the data and the keys are.** `%APPDATA%\ai.mirrormind.nautilus` holds the app's state. Whether the OpenRouter key is a file there (as `openrouter-key.secret` on the Mac), and where Pi's and the Claude provider's sign-ins live, and whether they move with the folder.
- **What the webview keeps.** WebView2 keeps preferences (such as the sidebar width) under `%LOCALAPPDATA%\<identifier>`, outside the folder the carry copies. Whether losing them is accepted.
- **The paths written inside the state.** `piSessionFile` and `sessionFile` hold absolute paths into the old folder, with backslashes and a drive letter, and a segment receipt hashes files whose bytes the carry changes. The rewrite has to treat both slash forms and letter case, and be proved on a real carried home before it is used.
- **How the script runs on Windows.** `carry_03_state.mjs` copies with `cp -c` (cloning on APFS) and recognizes running apps by their `.app` path. On Windows there is no cloning, so the copy costs the real size of Pi and the transcripts, and the process check is another. Whether it runs on the Node bundled with the app or in PowerShell, since a person may have no Node.
- **Reputation of a new binary.** The Windows build is unsigned. A new product name and binary may raise Microsoft Defender SmartScreen or Smart App Control again (see CR317), and the people met live have to be told what to expect.
- **Warsaw.** Whether the fix of CR442 (the retry with only Microsoft-signed DLLs) holds under the new name, which should not matter but has to be seen on the machine that has it.

## Open Questions: Mac And Decisions

- **The two Intel Macs.** The script was written for the 0.3 to 0.4 carry on macOS and would be reused with the identifiers changed; the Navigator's Mac carries from `ai.mirrormind.nautilus` while keeping `ai.mirrormind.desktop.ts` untouched.
- **The old app on each machine.** What happens to `Nautilus for Mirror.app` (or its Windows install) after a verified carry: kept as the way back for a time, then removed by the person, never by the script.
- **Signing.** The unsigned distribution waits on Apple (CV-009). Signing under the final name avoids doing it twice, so the order of this CR and the signing is to be decided.
- **The repository and the folder.** `nautilus-app` as a folder and the GitHub repository name follow CV-013.DS-007. Whether they return to `mirror-desktop` is a separate decision; the Journey id already matches.
- **The version.** Whether this is a new line (0.5) or a change inside 0.4, which the release guard ties to one identifier.
- **The icon and the sites.** What the app's icon is, and who changes the Mirror site and `nautilus.mirrormind.sh`.

## Not Built

The notice in the app that finds the old folder and says so (the Navigator, 2026-12-31). The carry is done live, one machine at a time.

## Proposed Path, For The Navigator To Validate

- A first Delivery Story that measures the Windows questions on the VM, with a throwaway home and no installed person's data, and records what it finds. It ends with the answers to the questions above, and builds nothing for production.
- A second one that renames what is seen, and moves the identifier, the channel and the release line together as one new line (as CV-013.DS-002 did), under a test-first guard.
- A third one that carries the state: the script for Windows and for Intel Macs, dry run first, all or nothing, the old folder never written. Then each carry, live, in the order the Navigator chooses.
- The Navigator's own Mac first, as in CV-013.DS-004, with the old app kept as the way back.

## Read

`docs/project/roadmap/cv-013-nautilus-for-mirror/` (above all DS-001, DS-002 and DS-003), `docs/project/history/nautilus-harness-transfer.md`, `docs/project/history/journey-configuration.md`, `scripts/release_line.mjs`, `scripts/carry_03_state.mjs`, `scripts/windows_install_smoke.ps1`, `src-tauri/tauri*.conf.json`. Read only; no build or test was run.

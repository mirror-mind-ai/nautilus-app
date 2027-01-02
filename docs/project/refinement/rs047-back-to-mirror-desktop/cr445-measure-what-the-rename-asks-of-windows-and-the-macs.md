[< RS047](index.md)

# CR445: Measure What the Rename Asks of Windows and the Macs

**Status:** captured 2026-12-31. Not started; the probes below are written and none has been sent
**Difficulty (estimated):** medium: the probes are small, but the VM has to be reset between them and two of them (the updater and the system's warning) need a test installer
**Driver:** Navigator
**Delivery:** none yet
**Manual:** none: this CR measures and builds nothing a person sees
**Requested:** by the Navigator on 2026-12-31, who asked that the questions of [CR444](cr444-back-to-mirror-desktop.md) be answered by a Change Request of their own and not by a Delivery Story, since a story delivers something and this only finds out

## Friction

CR444 moves the identifier, the app-data folder, the update channel and the release line of an app that is installed on five Windows machines and two Intel Macs. What the Windows installer, the updater, the state and the system's warnings do when the name changes has never been seen. A plan written on that ignorance would be a guess, and a wrong one is paid for on somebody's machine, live.

## What This CR Is

The questions that have to be answered before CR444 is planned, and the probes that answer each one. The Navigator sends the probes to the Windows VM (and, for the Mac questions, reads two folders on his own Mac); the agent reads what comes back and writes it in the record below. Nothing is built for production, published or sent to a person.

## Rules Of The Measurement

- **The VM goes back to a snapshot** before each probe that installs or carries; the snapshot's name is written in the record.
- **The Mirror home is a throwaway one**, a folder of the VM created for the probe and named explicitly. No person's home, key or sign-in is used.
- **Installers come from what exists:** the published `nautilus-latest-setup.exe`, and the Dev installer (`Nautilus for Mirror Dev`, identifier `ai.mirrormind.nautilus.dev`) that `windows.yml` builds and smokes. A test installer built by `docs/windows/manual-build.md` is allowed; it is never published and never given to a person.
- **Probes read.** A probe that has to change something says what before it does. No probe prints the contents of a key, a token or a sign-in file: only names, sizes, rights and dates.
- **A probe's output comes back whole**, pasted by the Navigator, with the date and the snapshot it ran on.

## Known Before Measuring

Read from the code on 2026-12-31, not run:

- the OpenRouter key is an owner-only file, `openrouter-key.secret`, in the app-data folder on every platform (CR180); the macOS Keychain only holds a key carried from an older version;
- the installer's hook (`src-tauri/windows/installer-hooks.nsh`) ends only the Node processes whose path is under its own install folder;
- the Dev installer already has another product name and identifier than the published one, so a second product beside the first needs no code.

## Questions And Probes

Each probe is PowerShell run on the VM unless it says otherwise. They are written to be pasted; read them before sending, and mark any that the agent should change.

### Q0. What machine is this

The record needs the ground the others stand on.

```powershell
[System.Environment]::OSVersion.VersionString
(Get-ItemProperty 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}' -ErrorAction SilentlyContinue).pv
(Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\CI\Policy' -ErrorAction SilentlyContinue).VerifiedAndReputablePolicyState
Get-MpComputerStatus | Select-Object AMServiceEnabled, RealTimeProtectionEnabled
```

It shows the Windows build, the WebView2 version, whether Smart App Control is off, evaluating or enforcing (0, 2, 1, to be confirmed), and whether Defender is on. The same VM must stand in for the people's machines, and this says how far it does.

### Q1. Does a second product install beside the first, or in its place

Install the published app, run this, install the Dev installer, run it again, and compare the two outputs.

```powershell
Get-ChildItem 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall' | Get-ItemProperty | Where-Object { $_.DisplayName -match 'Nautilus|Mirror' } | Select-Object DisplayName, DisplayVersion, InstallLocation, UninstallString
Get-ChildItem "$env:LOCALAPPDATA\Programs" -Directory | Select-Object Name
Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs" -Filter *.lnk | Select-Object Name
Get-ChildItem $env:APPDATA, $env:LOCALAPPDATA -Directory | Where-Object { $_.Name -match 'mirrormind|Nautilus' } | Select-Object FullName
```

It shows whether the two products have two uninstall keys, two folders and two shortcuts, or whether the second took the first's place. Then open both apps: they should run side by side, each on its own data folder.

### Q2. Does the installer of one disturb the other's running processes

With both apps open:

```powershell
Get-Process node -ErrorAction SilentlyContinue | Select-Object Id, Path
```

Run it, install over one of the two (the Dev installer again), and run it again. It shows whether the other app's `node.exe`, which the hook matches by full path, survived.

### Q3. Where the state and the sign-ins live

After a first run on the throwaway home, for the published app (`ai.mirrormind.nautilus`):

```powershell
Get-ChildItem "$env:APPDATA\ai.mirrormind.nautilus" -Recurse -Depth 2 | Select-Object FullName, Length, LastWriteTime
Get-ChildItem "$env:LOCALAPPDATA\ai.mirrormind.nautilus" -Recurse -Depth 2 -ErrorAction SilentlyContinue | Select-Object FullName, Length
cmdkey /list
icacls "$env:APPDATA\ai.mirrormind.nautilus\openrouter-key.secret"
Get-ChildItem "$env:USERPROFILE\.pi", "$env:USERPROFILE\.claude" -Recurse -Depth 2 -ErrorAction SilentlyContinue | Select-Object FullName, Length
```

It shows what the carry has to copy, what the webview keeps outside it (under `%LOCALAPPDATA%`), whether any sign-in is in the Credential Manager and so cannot be copied as a file, and the rights on the key file. Only names, sizes and rights come back; the files are not opened.

### Q4. What paths the state writes inside itself

On the same throwaway home, after one turn:

```powershell
Get-ChildItem "$env:APPDATA\ai.mirrormind.nautilus" -Recurse -Filter *.json | Select-String -Pattern '"(piSessionFile|sessionFile)"' | ForEach-Object { $_.Line.Trim() }
```

It shows how the absolute paths are written: backslashes escaped or not, the drive letter's case, short or long names. The rewrite of the carry has to treat what is found, and a segment receipt hashes files that the carry changes.

### Q5. What a carry costs and keeps on Windows

On a copy of the throwaway folder:

```powershell
$from = "$env:APPDATA\ai.mirrormind.nautilus"; $to = "$env:TEMP\carry-probe"
(Get-ChildItem $from -Recurse -File | Measure-Object Length -Sum).Sum
Measure-Command { robocopy $from $to /E /COPY:DATSO /DCOPY:DAT /NFL /NDL /NJH /NJS } | Select-Object TotalSeconds
icacls "$to\openrouter-key.secret"
where.exe node
```

It shows the size and the time of a copy without cloning, whether the key file keeps its rights after it (compare with Q3), and whether the person's machine has a Node of its own: when it does not, the carry has to run on the app's bundled one, whose path the record also asks for (`mirror-host\node\node.exe` under the install folder).

### Q6. What the updater does across a name

This one needs a test installer of another product name and identifier, signed with the self-update rehearsal's test key (`src-tauri/tauri.self-update.test.conf.json`, `docs/update/local-self-update-rehearsal-2026-09-07.md`, `npm run self-update:preflight`) and a manifest served from the VM. The first act of this probe is to read those and say whether the rehearsal still works; if it does not, the question stays open and the CR says so, instead of guessing.

With it working, the installed published app is offered the other product's installer, and the record says what is installed, what is replaced, what is relaunched and what the old app does next.

### Q7. What the system says of a binary with a new name

On a clean snapshot, with the installer downloaded by a browser (so it carries the mark of the web), and run:

```powershell
Get-Content "$HOME\Downloads\<installer>.exe" -Stream Zone.Identifier
```

The Navigator also keeps the screen of whatever SmartScreen or Smart App Control shows, with its date, since the app is unsigned (CR317). It shows what each person will meet and has to be told. The Warsaw module of CR442 is on no VM; whether the fix holds under another name stays open and says so.

### M1. What the Intel Macs hold (read only)

On the Navigator's Mac, and on Veronica's when the Navigator can:

```bash
du -sh "$HOME/Library/Application Support/ai.mirrormind.nautilus" "$HOME/Library/Application Support/ai.mirrormind.desktop.ts" 2>/dev/null
ls "$HOME/Library/WebKit" "$HOME/Library/Caches" "$HOME/Library/Preferences" 2>/dev/null | grep -i 'mirrormind'
security find-generic-password -s ai.mirrormind.nautilus >/dev/null 2>&1; echo "keychain item: $?"
sw_vers -productVersion; uname -m
```

It shows the size of the carry, what lives beside the app-data folder (webview storage, caches, preferences), whether a legacy Keychain item exists, and the system and chip. It also confirms that the 0.3 folder, the Navigator's way back, is still there and must not be reused.

## Record

Nothing has been sent. Each row is filled when the output comes back, with its date and snapshot.

| Probe | Sent | What it showed | What it changes in CR444 |
|-------|------|----------------|--------------------------|
| Q0 the machine | yes, 2026-12-31, VM original, alpha.33 installed, nothing changed | Windows 10.0.26300.0, a development build and not a release most people run. WebView2 159.0.4402.55. Smart App Control value 2 (read as evaluation; to confirm). Published app reads 0.4.0-a33. `Get-MpComputerStatus` returned nothing, but `WinDefend` and `wscsvc` run | Q7 depends on the Smart App Control mode, and the Journey's own note says it can be turned back on in an updated Windows 11, so the mode is read on the day of each probe. The build is not a typical one, so this VM is not proof for every person |
| Q0 Defender, part 2 | yes, 2026-12-31 | `WinDefend` and `wscsvc` Running | Defender is present and running; the empty `Get-MpComputerStatus` is not a Defender absence |
| Q1 part 1, the state before any install | yes, 2026-12-31 | Uninstall keys under HKCU: `Nautilus for Mirror` 0.4.0-alpha.33 and `Nautilus for Mirror Dev` 0.4.0-alpha.41, each with its own install folder under `%LOCALAPPDATA%\Nautilus for Mirror` and `%LOCALAPPDATA%\Nautilus for Mirror Dev`. Two Start menu shortcuts. Four data folders: `ai.mirrormind.nautilus` and `.dev` in both Roaming and Local. There is no `%LOCALAPPDATA%\Programs` folder: this installer puts the app directly under `%LOCALAPPDATA%` | Q1 is largely answered by what is already here: the published product and a second product (the Dev) coexist with their own keys, folders, shortcuts and data. What is still open is whether a given installer wrote each of these or was left by an older one, which the listing cannot say |
| Q1 part 2, the Dev installer over the Dev | not yet | | |
| Q2 the hook, part 2, both apps open | yes, 2026-12-31 | The published a33 is open as `mirror-desktop.exe` (PID 844, `%LOCALAPPDATA%\Nautilus for Mirror\`), and the Dev as `mirror-desktop-dev.exe` (PID 7596). The Dev's `node.exe` is PID 9336; the earlier second Dev node (9488) is gone. No `node.exe` of the a33 is running with the app idle | The published app's host seems to start with a turn and not while idle, so the hook cannot be measured against it until a turn runs. The hook matches a node by the full path of its own install folder, and the Dev's node and the a33's would never match each other's folder; what matters is whether an install of one product leaves the other product's node running, which needs an install with both running. A turn in the a33 would start its host; it must run on a home the Navigator names as a throwaway one first |
| Q2 the hook, part 3, baseline before the install | yes, 2026-12-31 15:07 (-03:00), VM original, the disposable home confirmed by the Navigator | Both products open, with their hosts running after one short message in the published a33: `node.exe` PID 2372 under `%LOCALAPPDATA%\Nautilus for Mirror\mirror-host\node` (a33) and PID 9336 under `...Nautilus for Mirror Dev\mirror-host\node` (Dev). The Dev app is `mirror-desktop-dev.exe` PID 7596 and the a33 is `mirror-desktop.exe` PID 844. Uninstall keys still show a33 and alpha.41 | The baseline for the install that follows: a33's host PID 2372 must be checked after the Dev alpha.50 installs over the Dev. The Dev's host PID 9336 is in the Dev's own folder and is the one the hook matches |
| Q2 the hook, part 4, after the same-version Dev reinstall | yes, 2026-12-31 15:37 (-03:00), VM original | The published a33 kept its app (PID 844) and its host (`node.exe` PID 2372), the same PID as the baseline. The Dev app (PID 7596) and its host (PID 9336) are gone, because the Navigator had closed the Dev before the installer asked, and the Dev was not started again. Uninstall keys unchanged: a33 0.4.0-alpha.33 and Dev 0.4.0-alpha.41 | The a33's host survived a same-version reinstall of the Dev with the Dev closed by hand. Confounded: the Dev's host is gone, but the Dev was closed by hand before the installer ran, so its absence does not show that the hook killed it. The case that separates the two (the Dev left running, so the installer's own kill acts on it) is not measured |
| Q7 part 1, the installer's dialog, read from the screens | yes, 2026-12-31 | The installer found the Dev running and showed "Nautilus for Mirror Dev is running! Click OK to kill it", with OK and Cancelar. The Navigator closed the Dev and then clicked OK. The last screen offered "Run Nautilus for Mirror Dev" and "Create desktop shortcut", both checked. The desktop shortcut is a new item in the desktop | The dialog that asks to end a running app is the installer's own check, not the hook that matches node by path. An installer that finds the app open asks the person before ending it, and the person has to be told so. The SmartScreen and the mark of the web (Zone.Identifier) of this installer are not in the screens: still open |

| Q3 state and sign-ins | yes, 2026-12-31, VM original, a33 open | Roaming `%APPDATA%\ai.mirrormind.nautilus` holds `anthropic\`, `homes\home-8ce567e8-...\` (one home, with `pi-sessions`, `journey-registry`, `turn-journal`, `mirror-context` and the others), `pi\`, `agent-settings.json`, `openrouter-key.secret`, `openrouter-key.v1.json`, `pi-device-id`, `runtime-home.v2.json`, `whats-new-state.v1.json`, `window-geometry.json`. Local `%LOCALAPPDATA%\ai.mirrormind.nautilus` holds only `EBWebView\` (the webview's profile: `Default\Local Storage`, `Login Data`, `Network`, `Preferences`). `cmdkey /list` shows two Microsoft account entries and no entry for Anthropic or OpenRouter. The Claude sign-in is a file, `%USERPROFILE%\.claude\.credentials.json`, and Pi's is `%USERPROFILE%\.pi\agent\auth.json`. `icacls` on `openrouter-key.secret` lists SYSTEM (F), Administrators (F) and the user (F), each marked (I), inherited | The sign-ins are files, so they travel with a copy of the folder and need no Credential Manager. The webview's storage is under `%LOCALAPPDATA%`, outside the carry, as CR444 expected. The key is not owner-only: its rights are inherited from the folder and include SYSTEM and Administrators. The CR180 comment in `src-tauri/src/openrouter_key.rs` and the claim in the Known section above call it owner-only; that claim is wrong on Windows and is recorded here to be corrected by the Builder, not by this probe. The `.pi` and `.claude` files sit in the profile, outside the app folder, so a carry of the app folder alone does not move them |
| Q4 paths in the state | yes, 2026-12-31, VM original, after two Journeys of conversation | The `piSessionFile` values are written as `"C:\\Users\\Alisson\\AppData\\Roaming\\ai.mirrormind.nautilus\\homes\\home-8ce567e8-...\\pi-sessions\\<date>_<session>.jsonl"`: an uppercase drive letter, backslashes doubled inside the JSON, the long names, and the home's folder under `homes\`. The same path appears in `liveIdentity` and in `reconciliation.checkpoints.pi.sessionFile` of each conversation. Two conversations were found, `personal-growth` (from 2026-11-26) and `producao-de-conteudo` (from 2026-12-01) | A carry has to rewrite each of these path values, in both places, as the same drive, case and separators, and must keep the receipt's hashes valid. Rewriting only the forward slashes is not enough: the doubled backslashes in the JSON are the form the file uses. The probe read only the lines that match the pattern, not the messages |
| Q5 carry cost and rights | yes, 2026-12-31, VM original, a33 open | The app folder holds 447,470,007 bytes (about 427 MiB) in its files. The `robocopy /E /COPY:DATSO` copy into `%TEMP%\carry-probe` took 374.1 seconds, about 1.2 MB/s. The copy's `openrouter-key.secret` lists SYSTEM, Administrators and the user, all inherited. `where.exe node` found no Node on the PATH | The cost is real: a copy of this size takes minutes on this VM, so the carry must be timed and say so to the person beforehand. The rights listing does not prove that `/COPY:DATSO` kept them, because a new folder under `%TEMP%` inherits its parent's rights; that question stays open and needs a source with rights set on purpose. No Node on the PATH means the carry has to run on the app's bundled `mirror-host\node\node.exe` |

| Q6 the updater across a name, first act (read only) | yes, 2026-12-31, on the Mac | The September rehearsal (`docs/update/local-self-update-rehearsal-2026-09-07.md`) is still a valid record, but its artifacts are gone: `.tmp/self-update-rehearsal/` does not exist. `npm run -s self-update:preflight` says READY for `ai.mirrormind.nautilus` 0.4.0-alpha.50, and its boundary says it signs nothing. The test config's `pubkey` (`DB73F716…`, in `src-tauri/tauri.self-update.test.conf.json`) matches none of the local keys: `~/.mirror-desktop-updater/private-test` is `8B87A960…`, and `~/.mirror-desktop-updater/alpha` is `FB7517E1…`, the production key that `tauri.nautilus-update.conf.json` carries | BLOCKED. No test installer can be signed for the test config as it stands, so Q6 cannot run. The fix is a decision for the Navigator, not for this probe: either a new test key is generated and the test config's `pubkey` changed to it, or the existing `private-test` key is used by changing that config to `8B87A960…`. Either change is to a file in the repository and needs its own word. The production key must never be used for this test |
| Q6 the updater across a name, the test key | yes, 2026-12-31, on the Mac | At the Navigator's word ("vamos pelo caminho de gerar uma chave nova") a new test key was generated with `tauri signer generate`, without a password, in `~/.mirror-desktop-updater/rs047-test/` (the private key mode 600). Its minisign id is `C424E79921E0CF92`. The test config's `pubkey` was changed to it on the branch `cr445-q6-test-updater-key` (worktree `~/.cache/worktrees/cr445-q6-test-updater-key`, one line changed, one local commit, not merged), and the preflight still says READY on that branch | Q6 is no longer blocked by the key. What remains is a Windows test installer of another product name and identifier, built with this key, and a manifest the VM can reach; neither is built, and how to build the installer (CI or a Windows machine) is for the Navigator to choose. The private key is outside the repository and must not be committed. The production key was not touched |
| Q6 the updater across a name, the CI workflow | written, not run, 2026-12-31 | On the branch `cr445-q6-test-updater-key`: `.github/workflows/windows-update-probe.yml`, `src-tauri/tauri.update-probe-a.conf.json` and `...-b.conf.json`, and a test of eight checks, `src/tests/windowsUpdateProbeWorkflow.test.ts` (it passed, with the other Windows workflow tests). One commit builds two NSIS installers: A is the app as it is, with the test key and the updater pointed at `http://updates-probe.test:8765/latest.json`; B is `Mirror Desktop Probe` (`ai.mirrormind.probe`, binary `mirror-desktop-probe`, version `0.4.0-probe.1`), signed with the test key, with a `latest.json` that names it. It refuses the production key before building, signs only with the secret `RS047_TEST_UPDATER_KEY`, publishes nothing and keeps the files three days. An installed published app cannot be the one that is updated: it trusts the production key, so A must be installed on the VM (the duplicate, so the a33 baseline stays) | The test needs two outward acts that only the Navigator's word allows: pushing the branch to GitHub, and setting the secret `RS047_TEST_UPDATER_KEY` from the private key in `~/.mirror-desktop-updater/rs047-test/updater.key`. Neither has been done. Then, on the VM duplicate: install A, map `updates-probe.test` in the hosts file to the machine that serves the artifact, serve it on port 8765, and let A look for updates |
| Q6 the updater across a name, the CI run | yes, 2026-12-31: the secret `RS047_TEST_UPDATER_KEY` was set and the branch `cr445-q6-test-updater-key` pushed, at the Navigator's word. Third run, `53025553102`, green | The first run failed at the frontend build, because the app type-checks `src/tests` and the probe's test used `Buffer`; it passed Vitest and failed `tsc`. The second run was green but its installers were 9.6 MB against 35.9 MB for a real one, because the workflow called `tauri build` directly and left out the pinned Mirror host runtime, which only `scripts/mirror_desktop_channel.mjs` stages. The third run builds through that script and gives 36.1 MB installers. Files, kept on the Mac in `~/.cache/rs047-probes/update-probe-2/`: `Nautilus for Mirror_0.4.0-alpha.50_x64-setup.exe` (SHA-256 `673697353257b167cc7af0901300cddd8a92fdc62eaa497828c50aa0ccfe5d6d`), `Mirror Desktop Probe_0.4.0-probe.1_x64-setup.exe` (`6708e8daa907ab9e9c3df52375ba8839838a1df1d1ba979e4022ad99d6e66907`), its `.sig`, and a `latest.json` that names it at `http://updates-probe.test:8765/`. Artifacts expire in three days | The installers exist. What the updater does with them is still not seen: it needs the VM duplicate, the hosts entry for `updates-probe.test`, a server on port 8765 on the Mac, and the A app asked to look for an update. The lesson for the workbench: a workflow test that passes under Vitest is not proof, and the app's own build type-checks the tests |
| Q6 the updater across a name, on the VM | yes, 2027-01-02, VM original, 09:47 to 10:24 | The installed published a33 was replaced by the probe installer A (`Nautilus for Mirror` 0.4.0-alpha.50) through the installer's own "Uninstall before installing", with "Delete the application data" left unchecked. A's Settings > Updates > Check for updates then said "Version 0.4.0-probe.1 is available", "What's New details are unavailable for this release", "Published 2026-12-31T19:38:55.669Z", with an Update button: the manifest was read through the hosts entry `updates-probe.test`, the signature was accepted and the other product's name and identifier did not stop the offer. The Navigator pressed Update. The app closed and **nothing opened afterwards**, neither A nor B nor an installer window. Read afterwards: B is installed in its own folder `%LOCALAPPDATA%\Mirror Desktop Probe` (created 10:07:46: `mirror-desktop-probe.exe` 25,869,824 bytes, `uninstall.exe`, `mirror-host`, `nautilus-manual`), with its own HKCU uninstall key `Mirror Desktop Probe` 0.4.0-probe.1 and its own state folder `%LOCALAPPDATA%\ai.mirrormind.probe` (10:07:47). A was not replaced: its folder, its uninstall key (`Nautilus for Mirror` 0.4.0-alpha.50) and its data (`ai.mirrormind.nautilus`, with the Journeys and conversations) are as they were. No Nautilus process was running after. Opened by hand, `mirror-desktop.exe` started as 0.4.0-a50 with its Journeys, and Settings > Updates offered probe.1 again (the orange arrow beside the version is the same offer) | An update to a renamed product does not update: it installs a second product beside the first, leaves the first registered and running as it was, and relaunches neither. Whoever presses Update ends with two apps, one of them empty of their state, and no window to say so. That agrees with the decision that the carry is done live with each person and that the app carries no notice: the existing updater cannot be the road to Mirror Desktop. Not seen: whether a progress window flashed, whether the updater tried to relaunch and failed (there is no updater log: the only logs in `ai.mirrormind.nautilus` are `install.log` files of 2026-11-26, and the Windows Application log of that hour has no event from the app or its installer), whether B starts when opened by hand, and whether B's Roaming state is empty. Limits: the test key and plain HTTP, so this proves the behavior of the updater with another name and not the production flow; and A was installed over the a33, not alongside it |
| Q7 part 2, the installer over an installed version | yes, 2027-01-02, VM original | Run over an installed a33, the A installer opens on "Already Installed": "An older version of Nautilus for Mirror is installed on your system. It's recommended that you uninstall the current version before installing", with "Uninstall before installing" selected and "Do not uninstall". Next opens the uninstaller ("Uninstalling from: C:\Users\Alisson\AppData\Local\Nautilus for Mirror") with a box "Delete the application data", unchecked | This page appears because the new installer finds the same uninstall key. A product under a new name has a new key, so a person installing Mirror Desktop over Nautilus for Mirror would see no such page and would end with both installed, as B did. The unchecked box protects the state; the person needs to know it is there when they remove the old app |
| Q7 the system's warning | not reported | During the 2027-01-02 session the Navigator mentioned no SmartScreen or Smart App Control screen, and the `Zone.Identifier` stream and the hash of the downloaded installer were not read | Still open: without them nothing can be said of what the system warns when an installer under a new name is downloaded and run |
| M1 the Intel Macs, the Navigator's Mac, read only | yes, 2027-01-02 | macOS 26.6.2 (build 25G83), `x86_64`. Application Support: `ai.mirrormind.nautilus` 5.9 GB, `ai.mirrormind.desktop.ts` 4.6 GB, `ai.mirrormind.desktop` 1.2 GB, `ai.mirrormind.nautilus.dev` 2.0 GB. WebKit and Caches hold the folders `ai.mirrormind.desktop`, `.dev`, `.ts`, `.ts.dev`, `ai.mirrormind.nautilus`, `.dev` and `mirror-desktop` (same names in both listings, so they cannot be told apart from the output), and Preferences hold the plists `ai.mirrormind.desktop.dev`, `ai.mirrormind.desktop`, `ai.mirrormind.desktop.ts.dev`, `ai.mirrormind.desktop.ts`, `ai.mirrormind.nautilus`, `mirror-desktop`. Saved Application State: nothing. Keychain: no item for service `ai.mirrormind.nautilus` nor `ai.mirrormind.desktop.ts` (both "could not be found"). Applications: `Nautilus for Mirror.app` (`ai.mirrormind.nautilus`, 0.4.0-alpha.51), `Mirror Desktop TS.app` (`ai.mirrormind.desktop.ts`, 0.3.0-alpha.15), `Mirror Desktop Dev.app`, `Nautilus Harness.app` | The rename has two faces on the Mac that the Windows VM did not have: the state is in the gigabytes (5.9 GB for the 0.4 line, against 427 MiB on Windows), so a carry by copy is expensive here too; and a person may have three or four apps and folders for the same product, which the carry must name one by one. The Keychain item is absent, so on this Mac there is no secret to carry by that road; whether the provider key lives elsewhere (the file under `~/.pi` or the app's own folder) is not read here. Limit: the Caches and WebKit listings were not separated, and the Keychain is read by service name only, which is what the probe was asked to do |

The Dev installer used in Q1 and Q2 is `Nautilus for Mirror Dev_0.4.0-alpha.50_x64-setup.exe`, the CI artifact `nautilus-dev-windows-x64-setup` of run 52974428295, with SHA-256 `c22fa6e9cb01a96f03159f2dba3eb8fb445bb12ee360e6c953f4334180f8c55f`. It is a Dev over a Dev (alpha.41 to alpha.50), not a new product, so it tests an update of the Dev and not the name question. The name question is answered for the published product and the Dev by Q1 part 1.

Changed on 2026-12-31: the Navigator chose to run Q2 with the Dev installer already in the VM, `Nautilus for Mirror Dev_0.4.0-alpha.41_x64-setup.exe` (35,676,187 bytes, SHA-256 `F4834EFF735567F22E24765723E9B584DAB0D5B7D4845FFB90B0F5C7DC231EA9`), a same-version reinstall of the Dev that is already installed. The hook is the same in both versions and matches only the node of its own install folder, so the question of whether the published app's host survives an install of the Dev is answered the same way. The update from alpha.41 to alpha.50 (the file in the Mac's `~/.cache/rs047-probes/dev-installer/`, SHA-256 `c22fa6e9cb01a96f03159f2dba3eb8fb445bb12ee360e6c953f4334180f8c55f`) is a different path, not measured here, and stays open.

## Done Condition

The Navigator has read the record, every row says what it showed (or why it could not be answered), and CR444 has been corrected where a probe contradicted it. The record, not the VM, is what stays: the snapshots and the throwaway homes remain the Navigator's.

## Read

`docs/project/refinement/rs047-back-to-mirror-desktop/cr444-back-to-mirror-desktop.md`, `src-tauri/windows/installer-hooks.nsh`, `src-tauri/src/openrouter_key.rs`, `scripts/windows_install_smoke.ps1`, `scripts/carry_03_state.mjs`, `docs/update/local-self-update-rehearsal-2026-09-07.md`. Read only; no probe was run.

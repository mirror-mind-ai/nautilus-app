[< RS046](index.md)

# CR442: The Main Window That Was Not Born

**Status:** done, 2026-12-31. Closed on the Navigator's word after the author's report on pull request #61; merged into `main` as `bcf1c477`, not released. **The fix was measured with Warsaw's DLLs in the process on 2026-12-30 (before: window 0 of 26; with the change: 5 of 5 and 3 of 3); on 2026-12-31 Warsaw no longer loaded into the app on that machine, so the window opening with Warsaw loaded was not measured on the integrated branch.**
**Difficulty (estimated):** medium: Windows process creation and a security policy, which this Mac cannot compile or run
**Driver:** Navigator
**Delivery:** branch `cr442-window-not-born` (worktree `~/.cache/nautilus-cr442`), made of pull requests #59, #60 and #56 of @rodrigoimmaginario, `1db28fb1`, `acc0daa5` and `18f1baa1`; not merged, not released
**Requested:** by the Navigator on 2026-12-31, asking what to do about #60 because Warsaw is common among Windows users in Brazil
**Manual:** `guide/install-and-update.md`, "Nautilus could not create its window, so it is closing", with its Portuguese pair and the skill's index line, carried by the pull requests

## Friction

On 2026-12-30 Nautilus stopped opening on the author's Windows machine: the process stayed, with no window, and every click on the shortcut did nothing. The runtime creates the window before the app's `setup`, and when the webview cannot be made it only logs the error and answers `Ok`; the app installs no logger, so nothing said why. The single-instance plugin then handed each launch to that process.

The cause on that machine was Warsaw, which loads two DLLs (`wslbscr64.dll`, `wslbscrwh64.dll`) into `mirror-desktop.exe`. With them inside, WebView2 refuses the window (`0x80070578`). The author's table: the installed executable showed the window 0 times of 26; a copy under another name, 19 of 19; the installed executable with only Microsoft-signed DLLs allowed, 3 of 3. Alpha.47 to alpha.49 share the window stack, so the published releases do the same on that machine.

## What Is Built (by the author, read and run here)

- **#59, `main_window_birth.rs`.** At `RunEvent::Ready` the app asks the runtime whether the main window exists (`is_visible()`, since `get_webview_window` still answers for a window that failed). When it does not, it says "Nautilus could not create its window, so it is closing." and ends, on every system.
- **#60.** On Windows, before giving up, the app starts itself again once with `PROCESS_CREATION_MITIGATION_POLICY_BLOCK_NON_MICROSOFT_BINARIES_ALWAYS_ON` (the policy `msedgewebview2.exe` runs under) and ends. The new instance waits for the first to end before the single-instance plugin is set up (`NAUTILUS_STARTED_AGAIN_BY`, removed after reading), and the starter sets `SEM_FAILCRITICALERRORS` so a refused DLL does not raise a "Bad Image" box that holds the process. An instance already started that way, whose window fails anyway, tells and ends.
- `windows-sys` gains four features in `Cargo.toml`; the architecture page and the manual page say what the app does.
- **#56, carried on the same branch** (`18f1baa1`, merged as `27af5a77`) so that one push of `main` runs the CI once: the manual's chapter on what stays on the machine gives the Windows data folder, `%APPDATA%\ai.mirrormind.nautilus\`, read by the author on a Windows 11 install of alpha.44. It is documentation and its test; it conflicted only in the Portuguese page's `source:` hash, which was taken again from the English.

## Verified Here

Suite on the merged branch: 578 files and 5080 tests; build; `cargo test` 887 passed, 29 ignored; `manual:translations` reports no page behind. **The Windows code is `cfg(windows)`: this Mac does not compile it.** Only the author's runs on Windows and the Windows workflow say it builds and works.

## Decisions Taken With The Merge (the Navigator, 2026-12-31)

- The mitigation is asked for only after a window failed, so nobody whose window opens runs under it. Cost on a machine that needs it: two starts, about half a second more, and a program that works by loading its DLL into other apps (a screen reader's helper, an input method, a shell extension in a file dialog) does not reach the app while it runs that way.

## The Author's Report on the Integrated Branch (2026-12-31, pull request #61)

Warsaw rewrote its data file again on the morning of 2026-12-31 and no longer loaded into the app (only into the browsers); the author reads it as a data update that made Warsaw load into every process for about a day. On the integrated branch (a DEV build of `4b345cf0`, whose program sources equal `acc0daa5`): started the ordinary way, window in the first process 5 of 5; started under the mitigation, the app opens and runs 2 of 2; a window that cannot be made (a data folder WebView2 cannot write), the second process and then the message with no process left, 2 of 3. In the third, the first run after installing the build, the first process stayed with its window hidden for 12 s, neither failing nor showing: WebView2 seems to hang there instead of failing, and a creation that does not return never reaches `Ready`, so neither pull request covers it. The author also corrects "from 2026-12-30 the app did not open": it did not open for about a day. If Warsaw does this again it can reach every machine with it at once.

## Not Done

- **A window that hangs instead of failing** is not covered, and is not captured as a CR yet.
- **The window opening with Warsaw loaded on the integrated branch** is unmeasured; it needs Warsaw to load again.

- No second machine with Warsaw: the evidence is one machine and one Warsaw version (2.55.1.2).
- Not tried: whether wry 0.56.1's change to a failed `MoveFocus` (tauri-apps/wry#1799) alone would open the window.
- A Windows where the policy cannot be asked for; macOS and Linux (same code, run only on Windows).
- A release: prepared as alpha.50, published only on the Navigator's word.

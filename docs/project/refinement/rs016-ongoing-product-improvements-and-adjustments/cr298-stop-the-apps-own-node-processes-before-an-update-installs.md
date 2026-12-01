[< RS016](index.md)

# CR298: Stop the App's Own Node Processes Before an Update Installs

**Status:** done 2026-11-30, validated by the Navigator (PR #38, `985de12c`, in alpha.31); earlier: option B chosen by the Navigator, merged (`985de12c`) and in the alpha.31 build; waiting for the Navigator's validation on the Windows virtual machine
**Driver:** Navigator
**Requested:** on 2026-11-26, from the Windows 11 virtual machine, updating alpha.27 to alpha.28: the installer stopped with "Error opening file for writing: ...\Nautilus for Mirror\mirror-host\node\node.exe" and the choice Abort, Retry or Ignore. The Navigator pressed Retry after waiting a few seconds and the installation went on ("O Repetir e esperar funcionou, era isso mesmo"). The same update from alpha.26 to alpha.27 had run without the error.

## Friction

The installer cannot overwrite `mirror-host\node\node.exe` while a process runs from it, and the app starts
several: the Mirror host, a long-lived Node process that exits when its stdin closes, and the Pi
invocations, which run through the same embedded Node. An ordinary quit stops the Pi invocations
(`shutdown_pi_invocations` runs on `RunEvent::ExitRequested`), but the Windows updater does not quit: after its
`on_before_exit` hook, which only calls `cleanup_before_exit()`, it exits the process with
`std::process::exit(0)`, and `ExitRequested` never fires. The installer starts at once and reaches
`node.exe` while a child may still be closing. A person who meets the dialog can only guess that waiting and
pressing Retry is the answer; one who presses Abort leaves a half-updated install, and Ignore leaves an old
Node beside the new app.

What is known and what is not. Known: the file was in use at that moment and a wait and a Retry cleared it, so
it was a matter of time. Not known: which process held it. The Navigator did not look at the Task Manager
before pressing Retry, so the host, an idle Pi process or something outside the app (a scanner reading the
new file) are not told apart. The account of the updater's exit path is read from the plugin's source
(`tauri-plugin-updater` 2.11.0) and from `main.rs`, not observed.

## Planned

Options, none chosen:

- **A. The app stops what it started, then installs.** The JS flow splits the plugin's `downloadAndInstall`
  into `download()`, a native command that runs `shutdown_pi_invocations`, stops the Mirror host and waits
  a bounded time for them to be gone, and then `install()`. It fixes the cause, is testable in Rust, and does
  not touch the installer. It protects only an update started from the app.
- **B. The installer stops them.** A pre-install hook of the NSIS installer ends `node.exe` processes whose
  path is under the install folder (PowerShell filtering on the path, not on the image name, so another
  Node on the machine is left alone). It protects every route, including `get.ps1` and an installer run by
  hand over a running app, but it is a new piece in the installer that has to be built on the Windows route
  and tried on a machine.
- **C. Both,** A as the cause and B as the net.

The recommendation is A first, with the bounded wait and a test that a stuck child does not block the update
forever, and B only if the error is seen again on a route A does not cover.

## What Changed

On 2026-11-30 the Navigator chose **option B** ("aprovo a opcao B"), on the contributor's pull request
[#38](https://github.com/mirror-mind-ai/nautilus-app/pull/38) (Rodrigo, `rodrigoimmaginario`, refs #37), and had it
merged the same day. Merge commit `985de12c`; the author's commit is `5486c850`. The recommendation written above (A first)
was not followed: the author argues that B protects the update **into** the release that carries it, from any earlier
version and from an installer run outside the app, where A would protect only updates started from a version that
already has it. The two do not exclude each other (option C), and A is not done.

- **`src-tauri/windows/installer-hooks.nsh`**, wired as Tauri's `NSIS_HOOK_PREINSTALL` in `tauri.conf.json`. It walks the
  processes through the system's own calls (`CreateToolhelp32Snapshot`, `QueryFullProcessImageNameW`,
  `TerminateProcess`), ends only those whose executable is exactly `<install folder>\mirror-host\node\node.exe`, and gives
  each ten seconds to be gone. A process that cannot be opened is passed over. It starts no other program: a first
  version ran PowerShell and cost four to eight seconds of every installation.
- **`scripts/windows_install_smoke.ps1`** runs the installer again over a Node started from the installed `node.exe` and
  checks that it exits 0, that the Node was ended, that `node.exe` was written again and that another Node on the machine was left
  alone; on every pull request (development installer) and on the release workflow (user installer).
- **`docs/release/windows-release.md`**: a section on what the installer does before writing, and the "Not covered here"
  bullet that an earlier pull request had left broken across three lines. Its pointer reads "see below" for a section that
  is above it.
- Tests: `windowsInstallerEndsOwnNode.test.mjs` (the wiring, and where Tauri's NSIS compiler exists the step compiled
  alone) and `windowsInstallSmoke.test.ts`.

## Evaluation

Diff read in full. The PR's CI log, on its head `5486c850`, shows the smoke's five checks passing on a real Windows
installer; the author's control run without the step fails the two that matter (the Node is not ended, `node.exe` is
not written, with exit code 0). Run by the assistant: the three Windows test files, 32 passed and 4 skipped (those need the NSIS
compiler, absent on macOS). Merged into `origin/main` without conflict. The layout of `PROCESSENTRY32W` for a 32-bit
installer (556 bytes) and the registers the macro saves were checked against the source. If the step's comparison
of the path fails (a junction, a short name), it ends nothing and the installer behaves as before.

Not observed, and the author says so: the application's own learning host ended by the step (what was ended was a
process started from the same `node.exe`); the final form on the Azure virtual machines; a standard-user account; ARM64.
It costs about half a second a run. The step ends what it finds even when the application is still open, if the
installer is run by hand over it.

## Falsifier

On the Windows virtual machine, with the app opened, a message sent and answered (so Pi has run), an update
from one alpha to the next installs without the "Error opening file for writing" dialog. If the dialog
appears again, this CR reopens; if it appears with no Pi or host running, the cause is elsewhere.

## Evaluation

To be written with the change. First, a test that the update path stops the Pi invocations and the host before
the install is called.

## Validation Route

The installer that carries the step is the one an update runs, so the first update it can be seen in is **from alpha.31 to
the next alpha**, and not to alpha.31 itself. On the Windows virtual machine: open the app, send a message, then update to the next
alpha and read what the installer shows. An update to alpha.31 from alpha.30 still runs alpha.30's installer.

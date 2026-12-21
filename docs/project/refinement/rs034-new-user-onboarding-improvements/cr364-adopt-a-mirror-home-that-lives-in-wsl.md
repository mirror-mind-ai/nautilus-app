[< RS034](index.md)

# CR364: Adopt a Mirror Home That Lives in WSL

**Status:** done 2026-12-19; the Navigator reported it validated in production and said to close it. Released in alpha.40 (code `335e1b94`, merged into `main` with the release as `e7664693`). Earlier: in_progress from 2026-12-09, the Navigator chose A and B, built test first on branch `cr364-adopt-a-wsl-home`.
**Driver:** Navigator
**Requested:** on 2026-12-09, in this Journey: "Abra a CR para o cenário WSL. Eu simulei no windows de um amigo e aconteceu exatamente o que vc previu. Vou ter uma outra reuniao com outro amigo na mesma situação daqui a pouco e podemos usar o computador dele pra validar."

## Friction

A person who runs Mirror inside WSL (the Mirror is on Linux, and Linux runs inside Windows) installs Nautilus on the Windows side and wants to bring that Mirror's home. The home is a Linux folder, seen from Windows as a network path such as `\\wsl.localhost\<distro>\home\<user>\.mirror-minds\<name>`. Adopting it does not work.

**Observed (the Navigator, 2026-12-09, a friend's Windows machine):** the scenario was simulated and "happened exactly as predicted". The prediction was that adoption of the WSL home is refused. What the screen said, and at which step (folder choice, review, or the migration), was not given and is to be recorded at the next meeting. Nothing below is taken from that run.

## What Was Read in the Code (2026-12-09), not run

- **The host checks the path in the Windows way.** `adoptableHome` in `mirror-host/host.mjs` takes a home only if it is absolute, equals `resolve(homePath)`, is a real folder, is reached through no symlink (`realpathSync` must equal the path), and holds `memory.db` as a file. A `\\wsl.localhost\...` path is a UNC path and a WSL home can pass through symlinks; either can make the host refuse with `invalid_home_path`. Not confirmed.
- **The reading of the host's answer looks POSIX only.** `parseHomeAdoptionInspection` in `src/domain/mirrorHomeAdoption.ts` accepts an answer only when `homePath` starts with `/` and `dbPath` equals `${homePath}/memory.db`. A Windows path (`C:\...` or `\\wsl.localhost\...`) fails both, so the answer would be taken as no answer. If so, adopting any home on Windows fails at the review, WSL or not. This is the most important thing to settle first, because it may be a defect of every Windows adoption and not of WSL. The review's copy also writes `${homePath}/backups` with a forward slash.
- **A database reached over the WSL share.** SQLite needs file locking that the Windows to Linux bridge (9P) does not guarantee. Opening a live `memory.db` there risks corruption. This is general SQLite knowledge, not something the app was seen to handle.
- **Two homes, then.** Copying the home to a normal Windows folder makes two homes that drift apart: what is written in the WSL Mirror after the copy does not reach Nautilus, and the reverse. After Nautilus migrates the copy, the older Mirror in WSL should refuse a database newer than itself (the app's own `ahead` state shows the Core does this; the older CLI was not read).
- No file, test or document of the project mentions WSL.

## Validation to Run (the second machine)

With the dev installer of the branch (CI's `nautilus-dev-windows-x64-setup` artifact, installed beside the released app as *Nautilus for Mirror Dev*), do these in order and write down the exact message and step for each. Choose a home with a copy first; never point the test at the only copy.

1. Windows with a Mirror home on a normal Windows folder (`C:\...`, no WSL): does the review appear? This settles the `startsWith("/")` question.
2. The same home, chosen as the `\\wsl.localhost\...` path: what is refused and by which layer (the host's `invalid_home_path`, the empty answer, or the dialog).
3. A copy of the WSL home made to a Windows folder: does it open, migrate (with its backup) and mark?
4. After step 3, the Mirror in WSL against the migrated copy and against the original: what it says.

Also record, from `wsl --status` and `wsl -l -v` on the machine, the WSL version (1 or 2), because the path form and the file semantics differ.

## Decisions for the Navigator (not taken)

- **A.** Make Windows homes (step 1) work, and say plainly, before the choice is even tried, that a home inside WSL is not supported, naming the way out (copy it to a Windows folder). Smallest change, honest refusal.
- **B.** A guided copy: Nautilus offers to copy a WSL home to a Windows folder, verified, then adopts the copy. The person must be told that the two homes will drift.
- **C.** Support a WSL home in place. Not recommended: it opens a live SQLite file across the 9P bridge.

The recommendation is A first, since step 1 may be a defect of every Windows adoption, then B if the validation shows that people with a WSL Mirror are real users and not a one-off.

## The Navigator's Decision (2026-12-09)

"opcao A e B. Ele explica o problema e oferece fazer a cópia." Nautilus explains why a home inside WSL is not opened there and offers to copy it to a Windows folder; C (opening it in place) is not taken.

## What Was Built (2026-12-09, branch `cr364-adopt-a-wsl-home`, commit `335e1b94`)

- **Windows paths in the adoption answer.** `parseHomeAdoptionInspection` takes the separator the home is written with (`homePathSeparator`: `/` for POSIX, `\` for `C:\...` and `\\server\share\...`), and the review names the backup folder the same way. Before this, on Windows, the answer to every inspection was dropped and the person read "Nautilus could not read what this home holds. Choose it again."
- **A home inside WSL is recognised before anything reads it** (`src/domain/wslHome.ts`, and `wsl_location` in `src-tauri/src/wsl_home.rs`): `\\wsl.localhost\<distro>\...` and `\\wsl$\<distro>\...`, in any case and with either slash.
- **The offer** (`src/app/WslHomeCopyOffer.tsx`): where the home is in WSL, why Nautilus does not open its database through the bridge, that the copy goes into the Windows user's `Mirror Homes`, that the home in WSL is not changed and its backups folder is not copied, to close the Mirror in WSL first, and that afterwards there are two homes that do not reach each other. Actions: *Copy to Windows and open* and *Choose another home*.
- **The copy** (`copy_wsl_home_to_windows`, serialised and off the main thread; census 136 to 137): into `Mirror Homes\<name>`, or `<name>-wsl`, `<name>-wsl-2` up to `-9` when taken. It leaves out `backups` and `.mirror-desktop`, refuses a link or a special file, hashes every file as read and as written, reads `memory.db` and `memory.db-wal` again at the end and drops the copy if either changed, and renames a hidden staging folder into place, so the copy appears whole or not at all. The copy carries no marker, so it is then inspected and reviewed (migration behind the Core's backup) as any chosen home.
- **Tests.** `src/tests/cr364WslHome.test.tsx` (9, seven seen failing before the code) and `wsl_home::tests` (8, written with the code, not seen failing first). Full suites in a clean environment on macOS: vitest 454 files, 3883 passed, 12 skipped; cargo 691 passed, 15 ignored; `tsc` clean.

**Not established:** nothing ran on Windows. Whether `fs::read_dir` and `File::open` behave on the `\\wsl.localhost` share as on a local folder, how long a large home takes to copy there, and whether the folder picker returns the share in this form are for the validation below.

## Plan

1. **Tests first, seen failing.** A parser test with Windows paths (`C:\Users\x\.mirror-minds\n` and the `dbPath` the host returns) and a host test of `adoptableHome` with a UNC path.
2. Settle by the validation above which of the layers refuses, then change only that layer.
3. For A: the refusal for a path that starts with `\\wsl` (or `\\wsl.localhost`, `\\wsl$`), said before the review, with the way out.
4. The review's backup path written with the platform's separator.
5. Record the validation in this file; the CR closes `done` only on the Navigator's word.

## What Is Not Established

- What the friend's screen said.
- Whether Windows adoption works at all today.
- Whether Nautilus has ever been run against a home on the WSL share.
- Anything about WSL 1.

## Closure (2026-12-19)

The Navigator said: validated in production, it can be closed. What was run on which machine and what it showed was not given to this record; the validation plan above (the second machine) is what was meant to be run, and the account of the run is the Navigator's. The branch and its worktree are no longer needed for this CR.

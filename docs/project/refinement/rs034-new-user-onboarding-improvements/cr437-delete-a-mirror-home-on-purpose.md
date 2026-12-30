[< RS034](index.md)

# CR437: Delete a Mirror Home on Purpose

**Status:** in progress 2026-12-29 on branch `rs034-cr437`: the refusals (slice 1) and the native act (slice 2) are built; the screen in Settings is not, so nothing in the app can call it yet
**Difficulty (estimated):** medium: a destructive act on a person's data, which needs a preview, a backup and a refusal rule; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `rs034-cr437` (worktree `~/.cache/nautilus-rs034-cr437`); not merged, not released
**Requested:** by the Navigator on 2026-12-29, after trying to remove a test Mirror: "eu não consigo apagar homes, apesar da mensagem 'Removing a Mirror from this list never deletes it.'" Asked for a CR.
**Manual:** the page on what stays on the machine (`guide/what-stays-on-my-machine.md`) and its Portuguese pair, and the Settings page's Mirror section, in the commit that builds it.

## Friction

Settings' Mirror section lists the Mirrors this app has opened (CR370). Each has **Switch**, or, when its folder is gone, **Remove from list**. Nothing in the app deletes a Mirror home: the only way to remove one is outside the app, in the Finder or a terminal. The line under the list, "Removing a Mirror from this list never deletes it.", is true, and it leaves a person who wants a home gone with no way to ask for it.

## Read (2026-12-29), Not Run

- `KnownMirrorsList.tsx`: the two actions are **Switch** and **Remove from list** only.
- `known_mirrors::forget_mirror` (`src-tauri/src/known_mirrors.rs`) removes the list entry and keeps the folder; it refuses the open Mirror.
- No command in `src-tauri/src/main.rs` or in `mirror-host/host.mjs` removes a home folder. The Core, as far as the host exposes it, has no delete-home call.

## What Is Wanted

Not decided. The Navigator decides which of these is wanted:
- a **Delete this Mirror…** action for a Mirror that is not open, which says what goes (the folder, its memories, its Journeys, its desks under `~/Mirror Personas/<home>`, which live outside the home), and asks for the person's word naming the home by its name;
- whether a backup is made first, and where it is kept, as the Core's own deletions do;
- whether the open Mirror can be deleted (recommended: no, it is switched away from first).

## Decided (the Navigator, 2026-12-29)

- **D1.** The action exists for a Mirror that is not open. The open Mirror is switched away from first.
- **D2.** A backup is made first. Suggested place: `~/Mirror Backups/<home name>-<date>.zip`, outside the home, so deleting the home never deletes its only backup. The Core's own `backups/` inside the home is not used, for that reason.
- **D3.** A checkbox, as in other deletions, decides whether the folders outside the home go too: the desks under `~/Mirror Personas/<home>` and the neutral folders under `~/Mirror Journeys/<home>`. Unchecked, they stay and the app says so.
- **D4.** The list's line is replaced by a sentence to be read again when built. Proposal (English): "Removing a Mirror from this list keeps its folder. To delete the folder, use Delete Mirror…." Portuguese pair to be written with it.

**Confirmed** by the Navigator on 2026-12-29: D1 to D4 as written, and no Core change; the app resolves this on its own.

## Read Before Building (2026-12-29)

- **The Core's backup holds the database only.** `mirror backup [--backup-dir PATH] [--mirror-home PATH]` writes `memory_<stamp>.zip` with one member, `memory.db`, a consistent snapshot (`VACUUM INTO`, checked before it is published). `mirror runtime backup --verify PATH` accepts only an archive of `memory.db` and its sidecars. Nothing in the Core zips a whole home.
- **The Core's backup prunes its folder.** After writing, it deletes every `memory_*.zip` older than 30 days in the folder it wrote to. It must never be pointed at `~/Mirror Backups` itself, only at a folder of its own. (`~/Mirror Backups` holds no such file today; it was listed, not changed.)
- **A Mirror owns more than its home.** Its desks and its Journeys' neutral folders are named after the home's folder name without leading dots (`~/Mirror Personas/<name>`, `~/Mirror Journeys/<name>`), so two homes with one folder name in different places share them. The app also keeps the home's own state in its data folder, `homes/<homeId>/` (Pi sessions, conversation segments, drafts, the turn journal), which neither D3 nor the list names.
- **The production home cannot pass.** A home is deleted only when it opens as a home made for Nautilus (`MarkedHome::open`: absolute, real path, no link, the app's marker).

## Slice 1: the Refusals (built 2026-12-29, tests first)

`src-tauri/src/mirror_deletion.rs` decides, reading the disk and never writing it, whether a Mirror may be deleted and which folders outside it would be named. Tests first (`mirror_deletion::tests`, 11; 10 red before the code). Refused: a Mirror not in the list; the open one, here or in another channel of the app; a folder that is not a home made for Nautilus (unmarked, a foreign marker, gone, a link, reached through a link); a home that holds the person's home folder or another Mirror (listed or open); and any name typed but the home's own (spaces around it are ignored). Outside, a folder is named only when it exists; one reached through a link, not a folder, or named by another Mirror in the list too, is shown with its problem and never offered; a home whose name gives no folder never names the shared roots. The rule naming those folders, written twice before (`persona_desk.rs`, `journey_workspace.rs`), is now one function, `mirror_home::outside_folder_name`. No command calls the module yet. Verified by the Rust suite (870 tests), the app suite (577 files, 5068 tests) and the build.

## The Backup's Form (decided by the Navigator, 2026-12-29: move, with the app's state)

D2 asked for a zip of the home in `~/Mirror Backups`. The Core zips only the database, so the app would make the rest. Two ways, both without a Core change:

- **Move, not zip (recommended).** The home, the app's `homes/<homeId>/` and, when checked, the outside folders are moved whole into `~/Mirror Backups/<name>-<date>/`. A move on one disk is one step that either happens or does not, keeps the database with its write-ahead log exactly as it was (a copy of a live SQLite file can tear), needs no new dependency, and leaves a folder that **Add a Mirror** can open again. Nothing is deleted by the app; freeing the space is the person's act in the Finder, as with the Trash. A home on another disk than `~/Mirror Backups` is refused with a sentence.
- **Zip, as D2 said** (not chosen). The Core's `backup --backup-dir` into a folder of its own for the database, and the app zips every other file of the home (a new Rust dependency), checks the archive, and only then removes the folders. Frees the space at once; more code on the destructive path.

The Navigator chose the move, with `homes/<homeId>/` going with the home: "Vai de mover para ~/Mirror Backups, com o homes/<homeId>/ junto." This replaces D2's zip; nothing is deleted by the app.

## Slice 2: the Act (built 2026-12-29, tests first)

- `mirror_deletion::plan_deletion` names `~/Mirror Backups/<name>-<date>/` (`-2`, `-3` when taken; `mirror` for a home whose name gives none) and what goes into it: the home as `<name>/`, the app's state as `Nautilus state/`, and, when the person checks it, `Mirror Personas/` and `Mirror Journeys/` from the folders outside that have no problem. What stays is named. `~/Mirror Backups` that is a link or a file is refused.
- `carry_out` makes the backup folder with `create_dir` (a folder that appeared since the plan is never written into) and renames each source into it, in order. A rename that fails, as one across disks does, puts every earlier one back and removes the folder it made: "Nothing was moved." The module holds no `remove_dir_all` and no `remove_file` outside its tests, and a source test says so.
- `preview` (what Settings will show before asking: the name to type, the refusal, the backup folder, the app state, the folders outside) and `delete` (every refusal again with the typed name, then the plan, the move, and the entry taken out of the list) read the list, the home open here and the homes open in the app's other channels (`homes_bound_elsewhere`, from the sibling data folders' bindings, read without opening the home). The commands `preview_mirror_deletion` and `delete_mirror` in `main.rs` only resolve the folders, the channels and the date; the command census goes from 147 to 149.
- Tests first: 11 more in `mirror_deletion::tests` (22 in all) and a source test in `main.rs`, each seen red. Verified by the Rust suite (882 tests), the app suite (577 files, 5068 tests) and the build. Not run against a real home, and no screen calls it.
- Not known by the app: a process outside it (a terminal `mirror`, a Pi) still writing in the home. On one disk the move keeps such a writer's file whole, now inside the backup.

## Verify Before Building

- Which folders a Mirror owns: its home, its desks (`~/Mirror Personas/<home>`, CR369), its Journeys' neutral folders (`~/Mirror Journeys/<home>`, CR404 Turn 4). A deletion that leaves them behind would be a second surprise.
- Whether the Core provides a safe removal, or the app removes the folder itself. The app must never delete a folder it did not make, nor one that is a link.
- The wording of the list's note, which must change to name the new action.

## Acceptance

To be written once the Navigator decides the scope. Tests first. At least: a Mirror that is open is never deleted; a link is never followed; a folder the app did not make is never deleted; nothing is removed before the person's word.

## Falsifier

A Mirror home is deleted without the person naming it, or its desks or neutral folders are left behind without being named, or the open Mirror is deleted.

## Not Done

- Slice 3: the screen in Settings (**Delete this Mirror…** on a Mirror that is not open, the preview, the checkbox for the folders outside, the typed name), the new line under the list (D4, now saying the Mirror goes to `~/Mirror Backups`), the manual EN and pt-BR, and the Navigator's validation in the dev build on throwaway homes.

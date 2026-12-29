[< RS034](index.md)

# CR437: Delete a Mirror Home on Purpose

**Status:** captured 2026-12-29; nothing built
**Difficulty (estimated):** medium: a destructive act on a person's data, which needs a preview, a backup and a refusal rule; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

## Verify Before Building

- Which folders a Mirror owns: its home, its desks (`~/Mirror Personas/<home>`, CR369), its Journeys' neutral folders (`~/Mirror Journeys/<home>`, CR404 Turn 4). A deletion that leaves them behind would be a second surprise.
- Whether the Core provides a safe removal, or the app removes the folder itself. The app must never delete a folder it did not make, nor one that is a link.
- The wording of the list's note, which must change to name the new action.

## Acceptance

To be written once the Navigator decides the scope. Tests first. At least: a Mirror that is open is never deleted; a link is never followed; a folder the app did not make is never deleted; nothing is removed before the person's word.

## Falsifier

A Mirror home is deleted without the person naming it, or its desks or neutral folders are left behind without being named, or the open Mirror is deleted.

## Not Done

- Everything: nothing is built.

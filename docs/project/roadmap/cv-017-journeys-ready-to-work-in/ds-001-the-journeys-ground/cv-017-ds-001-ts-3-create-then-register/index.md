[< Parent](../index.md)

# CV-017.DS-001.TS-3 - Create, Then Register

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 ("aceito. feche a ds").
**Type:** Technical Story

---

## Technical Story

In order that the Core is never asked to register a folder that does not exist,
As the frontend's Journey administration,
I want the create path to plan the folder, create it, and only then send `create_journey` with its path,
So that a Journey is registered only with a folder that is there.

## Outcome

The create mode of `submitJourneyAdministration` (`src/app/App.tsx`) and `src/domain/journeyMutation.ts`
run plan, create and register in that order. The embedded Core refuses a path that is not an existing
folder (`canonicalDirectory`, `invalid_path`), so the order is required, not a preference. The folder is
made first and empty; its three folders and five files are made only when the Core has accepted the
Journey. If the registration is refused, the empty folder is taken away again and the dialog says
Mirror's reason and that nothing was created (changed after the Navigator's validation, 2026-11-30:
the first build kept the folder and its files).

## Acceptance Behavior

```text
Given the New Journey form with "Create a folder for me"
When the person creates the Journey
Then the folder exists before create_journey is sent with its path,
  and the Journey's first turn runs in that folder

Given the Core refuses create_journey (a stale tree, an id already taken)
When the person reads the dialog
Then it says why the Journey was not created and that nothing was created,
  and the folder the attempt made is no longer on the disk

Given an existing Journey with no registered folder
When its turn runs
Then it works in its neutral folder as today (CR176), and nothing is created for it
```

## Scope

- The existing conflict and stale-tree handling of `journeyMutation.ts` stays as it is; the folder
  step comes before it.
- A refused attempt leaves nothing on the disk, so a second attempt starts from nothing and needs no
  memory of the first.

## Out Of Scope

- The edit form's project path, which keeps its two operations (CR130).
- Moving the folder of an existing Journey.

## Validation

Tests over the order in `src/domain/journeyMutation.ts`, source assertions on `App.tsx` where the
calls are made, and a dev run by the Navigator under a test folder they chose.

## Evidence

Built on 2026-11-29, test first: the twelve tests were written against a module that did not exist and
failed on the import, then the module was written. One assertion of mine contradicted the next one
(it forbade the prefix the next line required) and was corrected to forbid only a direct call with an
object literal.

**After.** Vitest: 402 files, 3370 passed, 4 skipped (3358 before, plus 12). `tsc` clean. No Rust
changed in this story, so cargo stays at 619 passed, 12 ignored.

**What was added.**

- `src/domain/journeyGround.ts`: `createJourneyWithGround` makes the ground, then registers, with its
  dependencies injected so the order is tested without React. `groundRequestFor`, `groundKey` and
  `keptGroundMessage` are its pure parts.
- `src/app/journeyGroundStorage.ts`: the one place that invokes `create_journey_ground`.
- `submitJourneyAdministration` in `App.tsx`: the create branch runs through it. The edit branch and
  its two project path operations are untouched, and nothing else calls the new command.

**How it behaves.**

- A folder that cannot be made stops the create: `create_journey` is never sent and the dialog says why.
- A registration the Core refuses leaves the folder and says where it is, that nothing was removed and
  why the Journey was not created. A tree that moved (the stale path) says where the folder is as well.
- The ground a refused attempt made is remembered in the dialog. A second attempt with the same slug,
  parent and chosen folder registers with it and does not make it again. A different slug, parent or
  folder makes a new one, and the earlier folder stays.
- A path typed or chosen in the form today is the folder the person chose: the command fills it and
  the Journey is registered with it. US-1 gives that choice its own form.

**Decisions taken while building, for the Navigator at validation.**

- The remembered ground lives in the dialog and is cleared when the dialog is opened again. After a
  restart a second attempt meets a planned folder that already holds files, which the command refuses
  with a message that says to choose it as an existing folder. The story text said the second attempt
  "finds the folder of the first through the plan of TS-1"; what is built is the memory of the dialog
  and the refusal, not a search of the disk for a folder the app made.
- An existing Journey with no folder is not touched: the new command is called from the create branch
  only, which the tests pin.

**Not verified.** The order has been tested with injected dependencies and the wiring by source
assertions; no real create has been run in the dev app. That is the Navigator's route at the end.

### Changed after the Navigator's validation (2026-11-30)

The Navigator ran the dev app and asked whether a refusal by the Core should simply say so and do
nothing. It should, and the first build did not: it kept the folder with its five files and
remembered it for a second attempt. That kept a Journey's worth of files on the disk for a Journey
that did not exist.

- **New order.** `prepare_journey_ground` makes only the Journey's folder (and the folder above it when
  that was missing too), empty, or finds the folder the person chose. The Core is asked. Then
  `settle_journey_ground` either makes the three folders and the five files (registered) or gives the
  made folders back (refused). The renderer cannot ask for a removal: the native side removes only what
  its own prepare recorded, and with `remove_dir`, which refuses a folder that has anything in it. A
  folder the person already had is never removed, because the prepare did not make it.
- **Registered but not read back.** When the registration reports a failure, the app reads the registry
  again before it gives anything back. A Journey Mirror did create is filled, never emptied; when the
  registry cannot be read, the folder is left as it is and the dialog says so.
- **Removed.** The memory of a folder between two attempts (`RememberedGround`, `groundKey`,
  `keptGroundMessage`, and the dialog's state for it) is gone, because a refusal leaves nothing to
  remember. `create_journey_ground` became `prepare_journey_ground`, and `settle_journey_ground` is new:
  the command census reads 135.
- **Counts.** Vitest: 402 files, 3408 passed, 4 skipped. Cargo: 642 passed, 13 ignored. `tsc` clean.
  The tests for the order, the refusal, the registry read, and the native prepare, settle and release
  were written before the code; they were not run red first, because they did not compile without it.
- **Not verified.** The new order has not been run in the dev app.

### Second round of the Navigator's validation (2026-11-30)

- **A refusal was read as a success, and the folder was filled.** The app asked Mirror whether a Journey
  with the new id existed after a failure, and an older Journey with that id answered yes. It took the
  refused Journey for a created one and made the starting files in the folder of the Journey that did not
  exist, which is what the change above was meant to prevent. The check is now the id and the folder that
  was made for it (`registeredWithFolder`), so only the Journey just created counts. The message for the
  rare real case reads "Mirror did create this Journey after all, so its folder was kept and its starting
  files were made."
- **The new Journey is selected and shown.** Creating a Journey left the focus on the one that was open,
  and a new Journey under a closed branch was out of sight. After the Core accepts it, the app selects
  the new Journey, opens the branches above it and scrolls the tree to it (`withoutAncestorsOf`, and an
  effect that waits for the registry to hold the Journey). This applies to every create, not only to one
  with a folder, because it is the same path.
- **The two folder choices read like the rest of the form.** They were in the muted grey at the browser's
  default size, bigger than the labels around them. They now use the text colour at 0.82rem, the same as
  the checkbox rows of Settings, and the computed style of the two is identical.
- **Counts.** Vitest: 403 files, 3416 passed, 4 skipped. `tsc` clean. No Rust changed in this round, so
  cargo stays at 642 passed, 13 ignored. The tests that failed first: the check with the folder, the
  helper for the branches above a Journey, and the colour and size of the choices.
- **Not verified.** The reveal and the repeated refusal have not been run in the dev app.

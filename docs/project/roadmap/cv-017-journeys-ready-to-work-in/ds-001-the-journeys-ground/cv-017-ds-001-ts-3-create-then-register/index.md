[< Parent](../index.md)

# CV-017.DS-001.TS-3 - Create, Then Register

**Status:** 🔵 In progress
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
folder (`canonicalDirectory`, `invalid_path`), so the order is required, not a preference. If the
registration is refused, the folder and its files stay, and the dialog says where they are. Nothing
is deleted.

## Acceptance Behavior

```text
Given the New Journey form with "Create a folder for me"
When the person creates the Journey
Then the folder exists before create_journey is sent with its path,
  and the Journey's first turn runs in that folder

Given the Core refuses create_journey (a stale tree, an id already taken)
When the person reads the dialog
Then it says the folder was created and where, and why the Journey was not,
  and nothing is removed

Given an existing Journey with no registered folder
When its turn runs
Then it works in its neutral folder as today (CR176), and nothing is created for it
```

## Scope

- The existing conflict and stale-tree handling of `journeyMutation.ts` stays as it is; the folder
  step comes before it.
- A second attempt with the same slug finds the folder of the first through the plan of TS-1 and does
  not create it again.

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

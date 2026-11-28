[< Parent](../index.md)

# CV-017.DS-001.TS-3 - Create, Then Register

**Status:** 🟡 Candidate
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

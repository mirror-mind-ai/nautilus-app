[< Parent](../index.md)

# CV-017.DS-001.US-1 - Choose Where the Journey Lives

**Status:** 🟡 Candidate
**Type:** User Story

---

## User Story

As a person creating a Journey,
I want the form to show where its folder will be and to let me choose an existing folder instead,
So that I know where my work will live before anything is made.

## Outcome

The project path field of the New Journey form becomes a choice. "Create a folder for me" is the
default and shows the planned folder from TS-1, which follows the parent as it changes. "Use an
existing folder" opens the folder picker the form has today. When the planned folder already holds
something, the form says so before the person creates the Journey.

## Acceptance Behavior

```text
Given the New Journey form with a parent selected
When the person types a slug
Then the form shows the planned folder inside the parent's folder,
  and the folder changes when the parent changes

Given "Use an existing folder" and a folder that already holds files
When the person looks at the form before creating
Then it says which starting files will be added and that nothing in the folder will change

Given a planned folder that already exists with files
When the person has not chosen it
Then the form says it exists, and the Journey is not created there unless the person chooses it
```

## Scope

- English copy, light themes through `--ui-text` and `--ui-muted`, and the macOS 12 floor of the
  frontend.
- Tests with `renderToStaticMarkup`.

## Out Of Scope

- The edit form's path.
- Moving or renaming folders.

## Validation

The Navigator creates Journeys in the dev app (`npm run tauri:dev`) with both choices, under a test
folder they chose, and checks what the form said against what was made.

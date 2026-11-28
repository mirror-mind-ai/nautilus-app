[< Parent](../index.md)

# CV-017.DS-001.TS-2 - Create the Folder and the Starting Files

**Status:** 🟡 Candidate
**Type:** Technical Story

---

## Technical Story

In order that a Journey begin with a place for what is worth keeping,
As the Rust shell,
I want one native command that creates the planned folder and the five starting files of the triad, deterministically,
So that the ground needs no model and its result can be tested.

## Outcome

A new Tauri command, registered through `src-tauri/src/native_command_serialization.rs`, creates:

| File | Starts with |
|------|-------------|
| `project/readme.md` | The Journey's name, its description as the purpose, and headings for stage, next steps and paths |
| `project/history.md` | A first dated entry: the Journey started |
| `process/agreements.md` | A title and one line: each standing rule, with its date and reason |
| `product/readme.md` | A title and one line: the index of the work and of what was found |
| `product/decisions.md` | A title and one line: each decision, with its date |

The texts are one constant, tested, in English until DS-003 gives them the Journey's language. The
folder names stay in English in every language, because the app checks them. The command returns the
paths it created and the ones it left alone.

## Acceptance Behavior

```text
Given a planned folder where nothing exists
When the command runs
Then the folder and the five files exist with the constant's text,
  and the reply lists the five paths as created

Given a folder the person chose that already holds some of the files
When the command runs
Then only the missing files are created, no existing file changes,
  and the reply lists what was created and what was already there

Given a link, or something that is not a folder, at the planned path or at any level the command would create
When the command runs
Then nothing is created and the reply says where and why
```

## Scope

- Only facts the app knows enter the files: the name, the description and the date.
- The serialization census of native commands grows by one.
- A measurement, recorded in this file: creating the folder inside a Git working tree, to see how the
  parent's status shows it.

## Out Of Scope

- Writing the briefing (DS-002) and translating the texts (DS-003).
- Any Git operation, `.gitignore` or remedy for a Git parent.
- Removing anything, at any point, including after a failure.

## Validation

Rust tests over temporary folders, in a clean environment. The constant's text has its own test, so a
change to it is a visible change.

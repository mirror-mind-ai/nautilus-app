[< Parent](../index.md)

# CV-017.DS-001.TS-2 - Create the Folder and the Starting Files

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 ("aceito. feche a ds").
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

## Evidence

Built on 2026-11-29, test first: the twelve tests were written with the module declared and failed to
compile for want of the four pieces they name, then the pieces were written and they passed. One test
of mine was wrong, not the code (it replaced a letter that also occurs in the fixed text); it was
corrected to use distinctive markers.

**After.** Cargo: 619 passed, 12 ignored, none failed (607 before, plus 12). Vitest: 401 files, 3358
passed, 4 skipped, the baseline. `tsc` clean. The command census reads 133. No new compiler warning:
the two that remain were there before.

**What was added.**

- `src-tauri/src/journey_ground.rs`: `starting_files` (the one text, with its own test),
  `create_ground` (makes the folder and the files that are missing), `make_ground` (plans the folder
  from the registry, or takes the one the person chose, and calls `create_ground`).
- `create_journey_ground` in `main.rs`, serialised and off the main thread, registered in the handler.
  It reads the tree again before it plans (CR197).
- `chosen_folder` in `journey_workspace.rs`: a folder the person chose is held to the rules a turn
  applies to a registered one.
- The `allow(dead_code)` of TS-1 is gone, because the plan is now called.

**How it keeps its promises.** Every level it would make is checked before the first is made, so a
refusal leaves the disk as it was. A file is written with `create_new`, so a file that exists, a link or
a folder in its place is left alone and listed, never written through. Nothing is removed, and a
failure after some folders were made leaves them where they are.

**The Git measurement** the scope asked for, made on 2026-11-29 in a throwaway repository with the same
layout the command makes: with one tracked file and a clean tree, the new folder shows as one line,
`?? garden/`. The five files show only with `git status -uall`. `git add -A` would stage them. No remedy
is offered here, as the story's out-of-scope says. What the measurement settles is that the parent's
status gains one untracked line, and that nothing is staged for the person.

**Decisions taken while building, for the Navigator at validation.**

- A planned folder that already holds files is refused by the command, with a message that says to
  choose it or give the Journey another id. The person's own choice of a folder is the only way to use
  one that holds files, which keeps the "unless the person chose it" rule of US-1. How a second attempt
  after a refused registration finds the folder it made is TS-3's.
- A folder the person chose is made canonical like a registered one, so a link in its path is followed
  by the system and not refused; a link at the planned path is refused.
- The preview of the planned folder that US-1 needs is a read-only command of its own, which US-1 will
  add and which moves the census to 134. The plan said the census grows by one in TS-2, and it did; the
  preview is a second, later change that the plan did not name.

### Changed after the Navigator's validation (2026-11-30)

`create_journey_ground` is now two steps. `prepare_ground` makes only the Journey's folder, empty, so
the Core can register it; `create_ground`, unchanged, makes the three folders and the five files and
now runs when the Core has accepted the Journey (`settle_ground`). A refusal removes the folders the
prepare made with `remove_dir` (`release_ground`). Details and counts are in TS-3.

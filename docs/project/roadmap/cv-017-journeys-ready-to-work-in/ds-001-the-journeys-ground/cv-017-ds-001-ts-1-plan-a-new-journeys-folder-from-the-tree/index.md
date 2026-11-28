[< Parent](../index.md)

# CV-017.DS-001.TS-1 - Plan a New Journey's Folder From the Tree

**Status:** 🟡 Candidate
**Type:** Technical Story

---

## Technical Story

In order that a new Journey's folder sit where the person expects it,
As the Rust shell,
I want a pure plan that names the folder of a Journey about to be created, from its slug and its parent's resolved folder,
So that creating the folder is a separate act that can be checked before it happens.

## Outcome

A function beside `plan_journey_workspace` in `src-tauri/src/journey_workspace.rs` returns the planned
path and what is there now: nothing, an empty folder, a folder with files, or something that is not a
folder. It reads the disk and writes nothing. The answer is data, as `WorkspaceFallback` is, so the
surface phrases it.

## Acceptance Behavior

```text
Given a new Journey with the slug "garden" whose parent works in /home/a/Mirror Journeys/house
When the plan is asked for
Then it names /home/a/Mirror Journeys/house/garden and says that nothing is there

Given a new root Journey
When the plan is asked for
Then it names a folder under the Journeys root: the folder the person's other root Journeys share
  when they agree, ~/Mirror Journeys otherwise

Given a planned path where a file, a link or a folder with files already exists
When the plan is asked for
Then it says which, and nothing is created or changed

Given a parent with no registered folder
When the plan is asked for
Then the parent's folder is its neutral folder (CR176) and the child is planned inside it
```

## Scope

- The parent's resolved folder is its registered path when usable, its neutral folder otherwise, by
  the same rules a turn uses today.
- The existing refusals hold: a link at any level, a path inside the Mirror home.
- The hidden Journeys root stays valid for Journeys that already use it; nothing migrates.

## Out Of Scope

- Creating anything, which is TS-2.
- Moving the folder of an existing Journey, or noticing drift, which is DS-006.

## Validation

Rust unit tests over temporary folders, run in a clean environment as the machine policy requires.

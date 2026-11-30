[< Parent](../index.md)

# CV-017.DS-001.TS-1 - Plan a New Journey's Folder From the Tree

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 ("aceito. feche a ds").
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

## Evidence

Built on 2026-11-29, test first: the nine tests were written and failed to compile because the
function did not exist, then the function was written and they passed.

**Baseline before any change, clean environment.** Vitest: 401 files, 3358 passed, 4 skipped. This
matches the count the alpha.29 prepare reported. The 399 files and 3354 passed seen earlier came from
the trial-merge worktree, not from `main`; why they differed was not checked file by file. Cargo: 598 passed, 12 ignored.

**After.** Cargo: 607 passed, 12 ignored, none failed. The frontend is not touched by this story.

**What was added**, in `src-tauri/src/journey_workspace.rs`, beside `plan_journey_workspace`:

- `plan_journey_ground(slug, parent, mirror_home, user_home)` returns a `GroundPlan` with the
  planned `path`, the `rule` that chose it (`InsideParent`, `SharedRoot` or `DefaultRoot`) and what is
  `existing` there (`Nothing`, `EmptyFolder`, `FolderWithFiles`, `NotAFolder` or `Link`).
- `GroundParent` is either a parent Journey (its id and registered folder) or the registered folders
  of the other root Journeys. The caller reads the tree; the function reads only the disk.
- A parent's folder is taken from `plan_journey_workspace`, so a parent with no usable folder puts its
  child inside the parent's neutral folder, and the refusals of a turn hold.

**Decisions taken while building, for the Navigator to see at validation.**

- Root Journeys agree only when every one of them has an absolute folder whose parent exists and is
  not the Mirror home. One that does not fails the agreement, and the root falls back to
  `~/Mirror Journeys`. This is the stricter reading of "when they agree"; the looser one would
  ignore the odd sibling and follow the rest.
- A link is reported at the planned path and refused where the folder's own parent would be.
  Ancestors higher up are not walked: the parent's folder comes from the canonical path a turn
  already uses, and the default root is checked as `neutral_folder` checks it.
- The three types and the function carry `#[allow(dead_code)]` until TS-2 calls them; it is removed
  there.

**Not done here.** Reading the tree to build the inputs, and creating anything, which is TS-2.

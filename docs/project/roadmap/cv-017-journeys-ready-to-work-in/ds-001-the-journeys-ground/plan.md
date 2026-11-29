[< Story](index.md)

# Delivery Story Plan - CV-017.DS-001

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposal, written 2026-11-29; not approved. The five child stories are traceable work packages of this one plan; the Navigator validates at the end, not after each one.

## Delivery Story

The Journey's Ground

## Pull

The Navigator pulled DS-001 on 2026-11-29, right after the CV-017 planning reached `main`. It comes first because it needs no model and no change to the Core, and because every later story of the capability stands on it: the briefing (DS-002), the starting prompt (DS-004) and the canvas strip (DS-005) all read the three folders this story makes. It is also the only one whose Done Condition can be checked by looking at a folder.

## Objective

A new Journey is created with its folder and five starting files already in place, and registered only after the ground exists, so the person can start working in it from the first conversation

## Child Work Packages

- CV-017.DS-001.TS-1
- CV-017.DS-001.TS-2
- CV-017.DS-001.TS-3
- CV-017.DS-001.US-1
- CV-017.DS-001.US-2

## Prepare

**What exists today, read from the code on 2026-11-29 (not run).**

- `src-tauri/src/journey_workspace.rs` (437 lines) holds `plan_journey_workspace`, a pure plan that picks the folder a turn runs in: the registered path when usable, else the neutral folder `~/Mirror Journeys/<journey id>`, flat by id (`NEUTRAL_FOLDER`, CR176). It refuses a link at any level and a path inside the Mirror home. Its tests already use temporary folders. TS-1 puts its plan beside it and reuses those refusals.
- The create path of the form is `submitJourneyAdministration` in `src/app/App.tsx` (about line 6397): it sends `create_journey` with `projectPath` only when the person typed one. Nothing creates a folder.
- The embedded Core (`mirror-mind` 0.44.2, `canonicalDirectory`) refuses a path that does not exist (`invalid_path`). That is why the order of TS-3 is required: plan, create, then register.
- The native command census in `src-tauri/src/native_command_serialization.rs` reads 132. TS-2 adds one command and moves it to 133.
- The create mode and the edit mode share one dialog; the edit form keeps its own project path and its two operations (CR130) and is outside this story.

**Numbers.** The suite baselines are recorded at the first step of implementation, in a clean environment, before any file changes. The last counts seen were 3354 passed and 6 skipped for the frontend (399 files), and 598 passed and 12 ignored for cargo; the alpha.29 prepare message reported 401 files and 3358 passed, and the difference was never reconciled. This plan does not guess which is right: the baseline taken at the start is the one the end is compared with.

**Risks.**

- **A folder is a thing a person owns.** A mistake here is not a wrong label, it is a file in the wrong place. The mitigation is structural: the command never overwrites, never deletes, never follows a link, and refuses what it cannot classify. Every test of it runs over a temporary folder.
- **The plan reads the app's cached Journey tree**, which can be older than the Core's (CR197 solved the same for turns). TS-1 must say what it does with a parent whose folder changed outside the app; the first answer is to take the plan again from a freshly read tree, as `plan_after_refresh` does.
- **A Git working tree as parent** may show the new folder as untracked. TS-2 measures this and records it; this story offers no remedy for it.
- **The embedded Core refusal after the folder exists** (a stale tree, a slug taken in the meantime) leaves a real folder with no Journey. It is left in place and named in the dialog, never removed. A second attempt with the same slug must find it and not fail on it.
- **A dev run creates real folders.** It must never create them among the Navigator's real Journeys or against the production Mirror home. See Decision 4.
- **Windows paths.** The code must build the planned path with `Path` joins, not string concatenation, and the tests must not assume `/`. The Windows workflow runs the Rust tests on every push, so a mistake shows there; macOS is where it is validated by hand.

## Decisions to Confirm Before Implementation

1. **The ground is made with the Journey's creation.** The Core registers only an existing folder, so the folder and the five files are made first and the registration follows (TS-3). Proposed: yes.
2. **In a folder the person chose, the app creates only the files that are missing**, says which, and changes nothing that exists, not even a file with the same name that looks empty. Proposed: yes.
3. **The root of a new root Journey** follows the folder the person's other root Journeys share when they agree, and `~/Mirror Journeys` when they do not or when there are none. Proposed: yes; the plan returns which of the two it used so the form can say it.
4. **Where the dev run creates its folders, and which Mirror home it is bound to.** Proposed: a test folder the Navigator names (for example under `~/Desktop/` or `/tmp`, never inside `~/Mirror Journeys` or `~/.mirror-journeys`), and a throwaway Mirror home made with `scripts/dev_ts_home.mjs`, bound only to the dev app's data folder. Before the first dev run the agent reads, without changing, which home the dev app is bound to today; if it is the production home, the run waits for the Navigator.

## Scope

- **TS-1** adds a pure function beside `plan_journey_workspace`. Given the new Journey's slug, its parent's resolved folder (or, for a root, the shared root of the other root Journeys, else `~/Mirror Journeys`) and the Mirror home, it returns the planned path, which rule chose it, and what is there now: nothing, an empty folder, a folder with files, a link, or something that is not a folder. It reads the disk and writes nothing. A parent with no registered folder is planned through its neutral folder.
- **TS-2** adds one native command, registered through `native_command_serialization.rs`, that creates the planned folder and the five files `project/readme.md`, `project/history.md`, `process/agreements.md`, `product/readme.md` and `product/decisions.md`, from one tested text constant, in English, with the folder names fixed in English. Only the name, the description and the date enter the files. It returns the paths created and the paths left alone, and refuses a link or a non-folder at any level. It records, in the TS-2 story file, a measurement of what a Git parent shows.
- **TS-3** makes the create path run plan, create and register in that order, in `src/domain/journeyMutation.ts` and `submitJourneyAdministration`. A refused registration leaves the folder and says where. The existing conflict and stale-tree handling stays and the folder step comes before it.
- **US-1** turns the project path field of the New Journey form into a choice: "Create a folder for me" (default, showing the planned folder, which follows the parent and the slug) and "Use an existing folder" (the picker the form has today), with the form saying what exists before the person creates and which starting files will be added.
- **US-2** checks that the Agentic Field of the new Journey shows the three folders and the five files, readable in the viewer, and that a project readme the person already had is untouched. No change to the Agentic Field is expected; if one turns out to be needed it is a finding, not a silent edit.

## Non-Goals

- The briefing, its working agreement and its language section (DS-002), and any Core change or call.
- Translating the texts of the five files, and the language field (DS-003).
- The Start and set up action, the starting message and the level card (DS-004).
- The canvas strip and the canvas instructions (DS-005).
- Existing Journeys: no folder of an existing Journey is created, moved, renamed or filled, and the edit form's path is untouched (DS-006).
- An icon (DS-007).
- Any Git operation, `.gitignore` or remedy for a Git parent.
- Removing anything, at any point, including after a failure, and adopting or overwriting a folder without the person choosing it.
- A release, a tag, a push or a version bump. Whether this story creates a release boundary is the Navigator's later word (`release-intent` is not recorded).

## Acceptance Behavior

```text
Given the New Journey form with a parent selected and a slug typed
When the person looks at the form
Then it shows the folder that will be created inside the parent's folder,
  it changes when the parent or the slug changes,
  and it says so if something already exists there

Given "Create a folder for me" and a planned folder where nothing exists
When the person creates the Journey
Then the folder and the five starting files exist with the tested text,
  the Journey is registered with that folder as its path,
  and its first turn runs there

Given "Use an existing folder" and a folder that already holds some of the five files
When the person creates the Journey
Then only the missing files are created, the form said which beforehand,
  and every file that was there is byte for byte as it was

Given the Core refuses the registration after the folder was made
When the person reads the dialog
Then it says that the folder was created, where, and why the Journey was not,
  and nothing is removed, and trying again with the same slug works

Given a link, or something that is not a folder, at the planned path or at a level the command would create
When the person tries to create the Journey
Then nothing is created and the dialog says where and why

Given a Journey just created
When the person opens its Agentic Field
Then project/, process/ and product/ and their five files are there,
  and the project readme shows the Journey's name and description

Given an existing Journey with no registered folder
When its turn runs
Then it works in its neutral folder as today and nothing is created for it
```

## Implementation Contract

- **Test first, one story at a time, in the order of the Order section of the DS:** TS-1, TS-2, TS-3, US-1, US-2. Each story starts with the failing test that states its acceptance behavior, and goes green before the next begins. The agent commits each story in its own commit (`CV-017.DS-001.TS-1: ...`) with a body that says why it exists; the Navigator's validation is at the end of the DS.
- **Rust tests** run over temporary folders in a clean environment, detached from the agent's shell, with a filter while a story is built and in full at the end of each story; cargo and vitest never run in parallel. **Frontend tests** use `renderToStaticMarkup` and source assertions on `App.tsx` and `journeyMutation.ts`, with CSS guards in `app.css`, light themes on `--ui-text` and `--ui-muted`, and the macOS 12 floor (no lookbehind, no `.at()`, a plain declaration before `color-mix()`, no `:has(` in the stylesheets).
- **The five files' text is one constant with its own test**, so a change to the text is a visible change. The folder names are fixed in English.
- **The census** of native commands goes from 132 to 133 and the comment records it. The CR158 census of `persistAgentSettings` call sites is not touched by this story.
- **Nothing outside the children is absorbed.** A scope change, a Core change, a finding about the Agentic Field, or a defect found in a neighbour (for example the empty-header table parser noted in CV-017) is recorded and brought to the Navigator, not built here.
- **No real Journey's folder is touched by any test or run.**
- **The records follow the code:** statuses of the five stories and of DS-001 move as the stories do, the CV-017 row and the canvas tree follow in the same commit, and `npm run roadmap:check` runs in a clean environment after each edit.

## Validation Route

The agent runs the Rust and frontend suites in a clean environment after each story and records the results in the test guide. The Navigator validates at the end, in the dev app under the test folder and the throwaway home of Decision 4: create a Journey with "Create a folder for me" under a parent, look at the folder on disk and in the Agentic Field, create another into an existing folder that already holds one of the five files, make the Core refuse a registration (a slug taken in the meantime) and read the dialog, and confirm that no existing Journey's folder was changed. The commands, the expected observation, the pass condition and the fail condition of each step are in [the test guide](test-guide.md). E2E automation is not required: the dev app is the end-to-end route and the tests cover everything below it.

## Stop Conditions

Stop and ask the Navigator if: the baseline suites do not pass before any change; a Windows or macOS behaviour makes the same plan answer differently; the Core refuses the order in a way the code reading did not predict; the dev app is bound to the production home; any step would write outside the test folder; the story seems to need a Core change; or the plan's scope no longer fits what was found.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval authorizes local implementation and local commits for the five children, and nothing else. Validation acceptance, pushing, any release, closing `done` and the debt decisions remain the Navigator's explicit words.

---

_Approval and lifecycle state are tracked by the Builder runtime, not duplicated in this plan._

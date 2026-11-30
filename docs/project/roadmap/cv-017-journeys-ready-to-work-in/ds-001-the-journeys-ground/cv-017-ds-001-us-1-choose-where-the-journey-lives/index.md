[< Parent](../index.md)

# CV-017.DS-001.US-1 - Choose Where the Journey Lives

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 ("aceito. feche a ds").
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

## Evidence

Built on 2026-11-29, test first: four Rust tests for the preview and fifteen frontend tests were written
against pieces that did not exist and failed on them, then the pieces were written. Two of my own
tests were wrong, not the code: a CSS guard that searched for text the edit had changed, and an import of
the stylesheet through `?raw`, which Vite processes; both were rewritten.

**After.** Cargo: 624 passed, 12 ignored, none failed. Vitest: 403 files, 3385 passed, 4 skipped.
`tsc` clean. The legacy WebKit gate passes. The command census reads 134.

**What was added.**

- `preview_journey_ground` (Rust, `main.rs`) and `preview_ground` (`journey_ground.rs`): the folder the
  create would use, where it came from, what is there and which of the five files it would add. It reads
  and makes nothing. The tree is read from Mirror just before (CR197).
- `JourneyGroundField` (`src/app/JourneyGroundField.tsx`) and `describeGroundPreview`
  (`src/domain/journeyGround.ts`): "Create a folder for me" (default) and "Use an existing folder", with
  the planned folder, where it sits, and what is there. The Choose button and the path input are the ones
  the form always had, shown only for an existing folder.
- In `App.tsx`: the choice and the preview as state, a 250 ms debounced read that drops a late answer for
  an earlier slug, and a refusal, before anything is made, of "Use an existing folder" with no folder.
  The edit form keeps its own project path field.
- Light themes: the legend, the choices and the notes join the light muted colour list in `app.css`.

**Deviation from the plan, for the Navigator.** The plan said TS-2 adds one command, and it did. US-1
adds a second, because the form needs a read that creates nothing, and a read with a flag on the command
that creates was the alternative I did not take. Both are serialised and off the main thread.

**Decisions taken while building.**

- A planned folder that exists with files is shown as such, and the command refuses it. The submit button
  is not disabled for it; the form says so, and the create says so again if the person goes ahead.
- The preview is silent until the slug matches the form's own pattern.
- The form has not been looked at in a rendered window: the tests read markup and source. The Navigator's
  look in the dev app is the route for how it reads and how it sits in each theme.

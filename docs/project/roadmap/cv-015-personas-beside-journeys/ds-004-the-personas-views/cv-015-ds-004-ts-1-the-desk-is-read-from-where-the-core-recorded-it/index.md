[< Parent](../index.md)

# CV-015.DS-004.TS-1 - The Desk Is Read From Where the Core Recorded It

**Status:** 🟠 Implemented on 2026-12-22 (plan and mockup approved the same day) on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation
**Type:** Technical Story

---

## Technical Story

In order that the person reads a persona's journal and reaches its desk without the frontend naming a path,
As the app's native shell,
I want `read_persona_journal` and `open_persona_desk` to start from the desk the Core recorded for the persona,
So that a journal is never read from, nor a folder opened at, a place the person did not set up.

## Outcome

`src-tauri/src/persona_desk.rs` gains two commands that take only the persona id, resolve the desk as
`persona_desk_state` does, and answer in words when there is none or it is gone. `read_persona_journal` reads `journal.md`
through the bounded read that serves a Journey's documents (`read_journey_document_at`, moved where both can call it if
needed, unchanged in behaviour) and adds the file's modification time; a missing file is its own answer, not a failure.
`open_persona_desk` opens the recorded folder in the system's file manager. The frontend's reader in
`src/app/personaDeskStorage.ts` checks the answer's shape, as its neighbours do.

## Acceptance Behavior

```text
Given a persona whose recorded desk holds journal.md
When its journal is read
Then the text and the file's modification time are answered

Given a persona with no desk, a gone desk, or a desk without journal.md
When its journal is read
Then each is answered as itself, in words, and nothing is created

Given a journal.md that links outside the desk, or is oversized or binary
When it is read
Then it is refused as the bounded read refuses it
```

## Scope

- The two commands, their registration, the frontend reader and their tests on temporary folders.

## Out Of Scope

- Drawing the Journal (US-1). Any write to the desk.

## Validation

Cargo tests on temporary desks; vitest on the reader's shape check.

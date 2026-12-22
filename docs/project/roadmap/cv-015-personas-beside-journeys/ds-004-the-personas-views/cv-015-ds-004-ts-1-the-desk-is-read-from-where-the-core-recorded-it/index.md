[< Parent](../index.md)

# CV-015.DS-004.TS-1 - The Desk Is Read From Where the Core Recorded It

**Status:** 🔵 In progress: built in the first round on 2026-12-22 and validated; revised the same day after the Navigator's validation, waiting for the Navigator's approval of the revision
**Type:** Technical Story

---

## Technical Story

In order that the person reads a persona's journal and works at its desk without the frontend naming a path,
As the app's native shell,
I want the journal and every Field command to start from the desk the Core recorded for the persona,
So that no file is read from, listed at or opened in a place the person did not set up.

## Outcome

`read_persona_journal`, built in the first round (`880215e3`), stays. The native root resolver behind the Field's
commands (`list_journey_documentation`, `read_journey_document`, `open_journey_document`, `open_journey_folder`,
`reveal_journey_artifact`) and the conversation's link classification accepts a persona's subject key and resolves it to
the recorded desk, as `persona_desk::desk_workspace` does for the turn; a Journey id resolves through the registry as
before. No desk and a gone desk are answered in words. `open_persona_desk` is removed: no view uses it (D9).

## Acceptance Behavior

```text
Given a persona subject key whose persona has a recorded desk
When the Field lists its root
Then it lists the desk's folder, and refuses a path that escapes it

Given a persona with no desk, or a gone desk
When the Field lists its root
Then it answers in words that say which

Given a Journey id
When the Field lists its root
Then it lists the registered working folder, as before
```

## Scope

- The resolver for a persona's subject key, on temporary desks; the commands that use it; `open_persona_desk` removed.

## Out Of Scope

- The Core's record of the desk. Any path sent by the frontend.

## Validation

Cargo on temporary folders; the Navigator's steps 3 and 4.

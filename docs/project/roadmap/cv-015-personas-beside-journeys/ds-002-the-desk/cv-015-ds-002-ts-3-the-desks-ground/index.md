[< Parent](../index.md)

# CV-015.DS-002.TS-3 - The Desk's Ground

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented on 2026-12-21 on the branch `cv-015-ds-002-the-desk` (`0cc031f7`, real-host proof `cdafe6c6`).
Tests written first and seen failing (15 of 19 against stubs). On the real Core a desk is set up and recorded, read
back by `readPersona` and `listPersonas`, taken by one persona only, and refused as `desk_taken`,
`desk_in_mirror_home`, `invalid_desk_path` and `persona_changed` with nothing written; preparing a persona makes
no desk in the home.
**Type:** Technical Story

---

## Technical Story

In order that a persona's desk be a real folder outside the Mirror home, recorded per home,
As the app's native side,
I want to plan a desk's folder without writing, make it, record it in the Core and give it its starting
files, and run every persona turn at the recorded desk,
So that no desk lands beside `memory.db` and no rehearsal home sets up production's desks.

## Outcome

In `src-tauri/src/persona_desk.rs`: `plan_persona_desk` (shared root of the home's recorded desks,
else `~/Mirror Personas`; the home and links refused; what is there named), `set_up_persona_desk`
(make, `setPersonaDesk`, starting files in the desk's language, nothing overwritten, an empty folder it
made removed on refusal), and the turn's folder read from `readPersona`'s `deskPath`. DS-001's
`DESKS_FOLDER` and `ensure_desk` are deleted.

## Acceptance Behavior

```text
Given a home with no recorded desks
When a desk is planned for the Coach
Then the plan is ~/Mirror Personas/coach by the default-root rule, and nothing is written

Given one recorded desk at <root>/strategist
When a desk is planned for the Coach
Then the plan is <root>/coach by the shared-root rule

Given a chosen folder inside the Mirror home, or reached through a link
When it is planned or set up
Then it is refused in plain words, and nothing is written

Given a folder that already has an agreements.md
When the desk is set up there
Then that file is left as it was and named as kept, and the other entries are made

Given the Core refuses the record
When the folder was made by the setup and is still empty
Then it is removed, and a folder that was there before is left

Given a persona with no recorded desk, or a recorded desk that is gone
When its turn is about to run
Then the turn is refused with the sentence of the plan's appendix, and nothing is made
```

## Scope

- Planning, making, recording, starting files, the turn's folder, provisioning that no longer makes a
  desk, the source guard.

## Out Of Scope

- Moving a recorded desk; noticing that its folder moved.

## Validation

Rust unit tests with temporary folders and a fake host; one real-host test recording a desk on the dev
pin.

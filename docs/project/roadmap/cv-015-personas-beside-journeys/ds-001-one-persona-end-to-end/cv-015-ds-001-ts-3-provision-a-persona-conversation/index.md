[< Parent](../index.md)

# CV-015.DS-001.TS-3 - Provision a Persona Conversation

**Status:** ✅ Done as Part 1 of DS-001. Validated by the Navigator in the dev app on 2026-12-21 ("Parte 1 Validada"), with the six steps of the test guide done. The code lives on the branch
`cv-015-ds-001-one-persona-end-to-end`, which never reaches `main`; what it proved is carried by Part 2.
**Type:** Technical Story (Part 1)

---

## Technical Story

In order that a persona have one continuous conversation with the same rigour as a Journey's,
As the Rust shell's provisioning path,
I want opening a persona's conversation the first time to make its bare desk, its thread and catalog
under the persona key, and one Mirror Conversation through the bridge,
So that the control-plane binding of a persona conversation is the same binding a Journey has.

## Outcome

The provisioning commands (`provision_journey_thread`, `create_desktop_conversation` and
`provision_mirror_conversation` in `main.rs`) ask TS-1's module what the key is. For a persona key:

- the desk folder is made empty inside the bound Mirror home if it is missing (the path decided in the
  plan), and never outside it;
- the thread, generation and activation receipt are written under the persona key, in the same files
  and schemas (`journey-threads/<key>.json`, `conversation-spaces/<key>/catalog.json`);
- the Mirror Conversation is ensured through `mirror_host_bridge::ensure_conversation`, which in Part 1
  translates to the fixture Journey (TS-2) and in Part 2 sends the persona subject (TS-8); this story
  does not know which;
- a second open finds and resumes what the first made.

For a Journey key nothing changes.

## Acceptance Behavior

```text
Given a rehearsal home and a persona with no desk and no conversation
When its conversation is opened
Then its desk exists empty inside the home, one thread and catalog exist under its key,
  and one Mirror Conversation exists for it

Given the same persona
When its conversation is opened again, or after a restart
Then the same thread, generation and Mirror Conversation are used, and nothing new is made

Given a Journey
When its conversation is provisioned
Then the files, calls and results are those of today

Given a persona that the Core does not know
When its conversation is opened
Then provisioning stops with a plain error and makes no desk, no thread and no conversation
```

## Scope

- The branch at each provisioning seam, through the subject module.
- Rust tests over temporary homes; the provisioning leases keep one lifecycle operation per key.

## Out Of Scope

- Setup files at the desk, the persona briefing and the desk path in the Core (DS-002).
- Specific conversations under a persona (DS-005).

## Validation

Cargo in a clean environment, and the files of a rehearsal home read after the dev app opened a persona.

## Evidence (2026-12-21)

- **Most of the binding already held under the key.** `sanitize_journey_id` accepts a persona key, so
  the thread, generation and receipt go to `journey-threads/<key>.json` and the catalog to
  `conversation-spaces/<key>/catalog.json` with no change, and TS-2's bridge translates the Mirror
  Conversation. A test pins the paths.
- **What was missing is what comes before.** `provision_journey_thread` now calls
  `prepare_conversation_subject` after it resumes a ready thread (so a second open, or an open after
  a restart, takes the saved thread and makes nothing) and before it reserves an operation, a Pi
  session or a Mirror Conversation. A guard over the command's source holds that order.
- **Preparing** (`src-tauri/src/persona_desk.rs`) is nothing for a Journey: no fence, no Core call, no
  disk. For a persona it is, each before the next: TS-2's fence, the Core's `readPersona` (an unknown
  persona stops with "Mirror does not keep this persona, so its conversation was not opened."), and
  the desk.
- **The desk** is `<home>/personas/<persona-id>/`, made empty only if missing and left as it is
  otherwise. A link or a file where either folder should be is refused, and a missing home makes
  nothing, so a desk cannot land outside the home.
- **Checked to bite.** Following links (`metadata` for `symlink_metadata`) turned the link test red;
  making the desk before the fence and the reading turned the refusal test red. Both restored.
- **One conversation per persona until DS-005.** `create_desktop_conversation` refuses a persona key
  before anything, with "A persona has one conversation for now.", rather than open a second path
  this story does not cover. `restart_journey_thread` is left as it is: it reaches the Core through
  the same translated `ensure_conversation`.
- **Against the real Core.** The ignored test `real_host_prepares_a_known_persona_and_refuses_an_unknown_one`
  ran green against the pinned `mirror-mind@0.45.0-next.1` in a throwaway rehearsal home: an unknown
  persona refused with no `personas/` folder made, the seeded `coach` given an empty desk.
- **Not yet seen end to end.** The whole command needs a running app; the rehearsal home's files after
  the dev app opens a persona are read at US-1's validation.


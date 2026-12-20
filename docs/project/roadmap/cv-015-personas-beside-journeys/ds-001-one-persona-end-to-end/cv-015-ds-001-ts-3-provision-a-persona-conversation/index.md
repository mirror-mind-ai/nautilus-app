[< Parent](../index.md)

# CV-015.DS-001.TS-3 - Provision a Persona Conversation

**Status:** 🟡 Planned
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

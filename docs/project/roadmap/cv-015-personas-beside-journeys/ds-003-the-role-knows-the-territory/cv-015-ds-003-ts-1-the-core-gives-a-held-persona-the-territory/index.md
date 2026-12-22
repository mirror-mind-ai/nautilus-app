[< Parent](../index.md)

# CV-015.DS-003.TS-1 - The Core Gives a Held Persona the Territory

**Status:** ✅ Done on 2026-12-22, validated by the Navigator with one reservation (see the DS), merged into `main` as `fa0a3f19` and the Core's RS014 into its `main` as `61d44307`, not released
**Type:** Technical Story (Core)

---

## Technical Story

In order that a persona at its desk knows the Journeys in motion and what it learns there returns to them,
As the Mirror Core,
I want a held persona's context to carry the panorama of the Journeys in motion, and the host's learning
pass to learn from that persona's conversation and file each memory under the Journey it concerns,
So that the Role weighs the territory without being told it, and its memories reach their Journeys.

## Outcome

C7 and C9 as [the request](../core-request-c7-c9.md) names them, built in the Core under its own
authorization in `mirror-core`, as RS014 on a short branch cut from `9c852ddc`, with the Core's gates.
No call is added and none changes its shape.

## Acceptance Behavior

```text
Given a held persona's full turn in a home with active, no-Status, paused and completed Journeys
When the context is delivered
Then it carries the panorama after the briefing, with the active and no-Status ones only, as their tree

Given a delta with no Journey changed, and then one after a Stage changed
When each is delivered
Then the first carries no panorama and the second carries it once, headed as a revision

Given a Journey turn, a routed persona or a turn with no subject
When the context is delivered
Then it carries no panorama

Given a held conversation idle past the rule with four new messages
When learnFromConversations runs
Then it learns that piece; each memory goes to the Journey it names from the list, else to none,
  always with the held persona; a Journey piece's prompt is byte for byte today's
```

## Scope

- The panorama's composition, delivery, rhythm and fences (C7).
- The learning pass's selection, the held piece's prompt section, filing and tasks (C9).
- The Core's own tests and gates; the finding on `learnPiece` recorded, not fixed.

## Out Of Scope

- C8, unless the Navigator keeps it (plan D5).
- The terminal's extraction, older conversations with no Journey, any release.

## Validation

The Core's suites in a clean environment; its commit named in TS-2.

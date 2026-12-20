[< Parent](../index.md)

# CV-015.DS-001.TS-5 - Run and Settle a Persona Turn

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order that a persona turn live in the three bodies exactly as a Journey turn does,
As the turn path (prompt envelope, process launch, Mirror context, outbox),
I want the seams of a turn to branch on the subject and everything else to run unchanged,
So that the stabilised sync carries a persona turn without learning anything new.

## Outcome

For a persona key, read through TS-1's module:

| Seam | Where | For a persona |
|------|-------|---------------|
| Prompt envelope | `createMirrorRuntimePrompt`, `src/agent/piProcessStream.ts` | a persona authority envelope naming the persona, in place of `[Nautilus Journey authority]` |
| Working folder | `resolved_journey_workspace` and `journey_workspace::anchor_session_cwd` in `main.rs` | the persona's desk |
| Mirror context | `mirror_context::prepare_turn`, `src-tauri/src/mirror_context.rs` | `deliverMirrorContext` with the persona held and no Journey (TS-2's C3); the surface event line names the persona |
| Delivery | the outbox drained into `appendConversationMessages` | appended with the persona as subject (TS-2's C2) |

Run authority, turn correlation, process events, the turn journal and the outbox carry the key as they
carry a Journey id today. Steering, cancellation and the end-of-turn tail run unchanged.

## Acceptance Behavior

```text
Given a provisioned persona conversation
When a turn is sent
Then the prompt carries the persona envelope, Pi runs with the desk as cwd,
  the context holds the persona with no Journey layer,
  and the journal record reaches settled with the Mirror receipt accepted

Given a persona turn running
When the person steers or cancels it
Then it behaves as a Journey turn does

Given a Journey turn
When it is sent
Then the envelope, cwd, context call and append are those of today

Given the app closes in the middle of a persona turn
When it opens again
Then recovery settles or reports the turn as it does for a Journey
```

## Scope

- The branches at the four seams, test first; the pure envelope composer gets its own cases.
- Verification at build time, recorded in the evidence: the learning pass (`mirror_learning.rs`) and
  title generation on a Conversation with no Journey, and the held persona across a Pi compaction.

## Out Of Scope

- The panorama, the persona briefing in the context, the per-turn persona (DS-002, DS-003).
- The interface (US-1).

## Validation

Vitest and Cargo in a clean environment; a turn in the dev app bound to a rehearsal home, read in the
Pi session, the turn journal and the home's database.

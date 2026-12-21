[< Parent](../index.md)

# CV-015.DS-001.TS-4 - Run and Settle a Persona Turn

**Status:** 🟡 Planned
**Type:** Technical Story (Part 1)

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
| Mirror context | `mirror_context::prepare_turn`, `src-tauri/src/mirror_context.rs` | `deliverMirrorContext` with `journeyId` null, which the pinned Core accepts today; the surface event line names the persona. In Part 1 the doorman still routes the persona; TS-8 holds it |
| Delivery | the outbox drained into `appendConversationMessages` through the bridge | the bridge's translation (TS-2 in Part 1, TS-8 in Part 2) |

Run authority, turn correlation, process events, the turn journal and the outbox carry the key as they
carry a Journey id today. Steering, cancellation and the end-of-turn tail run unchanged.

## Acceptance Behavior

```text
Given a provisioned persona conversation in a rehearsal home
When a turn is sent
Then the prompt carries the persona envelope, Pi runs with the desk as cwd,
  the context has no Journey layer,
  and the journal record reaches settled with the Mirror receipt accepted

Given a persona turn running
When the person steers or cancels it
Then it behaves as a Journey turn does

Given the app closes in the middle of a persona turn
When it opens again
Then recovery settles or reports the turn as it does for a Journey
```

## Scope

- The branches at the four seams, test first; the pure envelope composer gets its own cases.
- Verification at build time, recorded in the evidence: the learning pass (`mirror_learning.rs`) and
  title generation on the skeleton's Conversation, and the context across a Pi compaction.

## Out Of Scope

- Holding the persona (TS-8), the panorama, the persona briefing, the per-turn persona (DS-002, DS-003).
- The interface (US-1).

## Validation

Vitest and Cargo in a clean environment; a turn in the dev app bound to a rehearsal home, read in the
Pi session, the turn journal and the home's database.

## Found While Pinning the Journey Turn (TS-5, 2026-12-21)

- **The visible request is found by the envelope's header.** `project_dedicated_user_text_and_envelope`
  (`main.rs`) strips the envelope only after a first line of the form `[... Journey authority]`; any
  other header leaves the whole prompt as the person's words. A persona envelope must either keep a
  header this function recognizes or be taught to it in this story, with its own case beside the
  three it knows.
- **The context request has a seam.** `context_request` in `mirror_context.rs` builds what a turn
  sends to `deliverMirrorContext`; a persona turn sends `journeyId` null there, and the Journey case
  is pinned.

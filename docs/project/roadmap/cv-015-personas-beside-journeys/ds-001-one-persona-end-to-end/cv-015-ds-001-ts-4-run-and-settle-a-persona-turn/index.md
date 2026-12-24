[< Parent](../index.md)

# CV-015.DS-001.TS-4 - Run and Settle a Persona Turn

**Status:** ✅ Done as Part 1 of DS-001. Validated by the Navigator in the dev app on 2026-12-21 ("Parte 1 Validada"), with the six steps of the test guide done. The code lives on the branch
`cv-015-ds-001-one-persona-end-to-end`, which never reaches `main`; what it proved is carried by Part 2.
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

## Evidence (2026-12-21)

- **Prompt envelope.** `createMirrorRuntimePrompt` reads the key through `conversationSubject.ts`. A
  persona's turn carries `[Nautilus Persona authority]`, naming the persona id and no Journey, saying
  that "this Journey" names none and that the working folder is the desk. It never carries the key,
  and a request that reads as a Journey synthesis is sent as plain words, not to
  `ext-nautilus-synthesis`. A key with the prefix and no persona throws rather than being sent.
- **The header is one the projection knows.** `project_dedicated_user_text_and_envelope` reads
  `[Nautilus Persona authority]` as the app's own envelope, `nautilus`, so the visible request, the
  stored `userPromptEnvelope` and the doorman's prompt are found after it as after a Journey's. No new
  envelope value enters the persisted schemas. Checked to bite: renaming the header in the projection
  turned its test red.
- **Working folder.** `resolved_journey_workspace` answers a persona key with
  `persona_desk::desk_workspace` before any Journey plan, so the raw key never becomes a
  `~/Mirror Journeys` folder and the Journey rule that refuses a folder inside the Mirror home is not
  touched. The desk is made only when a turn is about to use it (`ensure`), and only past the fence; a
  preview names it and makes nothing. The compaction path and the Working in line go through the same
  function.
- **Mirror context.** `prepare_turn` asks `deliverMirrorContext` with `journeyId` null for a persona,
  through `conversation_subject::context_journey`. Read in the pinned Core: it accepts null and passes
  no Journey to the doorman. Whether the doorman then infers a Journey from the words is a Part 1 limit
  seen at validation, beside the routing that TS-8 holds.
- **Delivery** is TS-2's translation, unchanged here.
- **Unchanged.** Run authority, correlation, process events, the turn journal, the outbox, steering,
  cancellation and recovery carry the key as they carry a Journey id; no line of them changed.
- **Learning and titles.** The learning pass reads Core Conversations by interface, so the fixture's
  Conversation is learned from like any other, and its memories would carry the fixture Journey: a
  Part 1 limit, harmless in a throwaway home, that C2 and DS-003 settle. Title suggestion runs on
  Desktop Conversations only, which a persona does not have (TS-3), so it never meets the key.
- **Not yet seen end to end**: the turn in the dev app is read at US-1's validation.

## Correction After the Core's Reading (2026-12-21)

The evidence above says the context is asked with no Journey and the Core "passes no Journey to the
doorman". That holds for the call's argument, not for the turn: the Core may still take the session's
Journey, and in Part 1 the session was tied to the fixture Journey, so the persona turn probably carried
that Journey's layer. Part 1's claim was that the sync carries the turn, which validation confirmed; it
did not claim a context free of every Journey, and none was seen. C3 closes it, in
[the request to the Core](../core-request-c1-c4.md).

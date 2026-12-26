[< RS045](index.md)

# CR422: Call Another Persona Inside a Persona's Conversation

**Status:** captured 2026-12-24, its four decisions taken by the Navigator the same day; implemented 2026-12-26 as `0f9a7856`, validated by the Navigator in a dev build, closed `done` 2026-12-26 with merge `df146c6c` (Turn 5)
**Difficulty (estimated):** medium to large: it reverses one approved decision of the app (DS-007 D6) and needs a change in the Core, so it is two pieces, one in each; the Navigator corrects it
**Driver:** Navigator
**Delivery:** the Core's part is requested as C12 in [core-request-c12-c13.md](core-request-c12-c13.md) (2026-12-26, Turn 4); the Core built it as CR247 in `mirror-mind@0.45.0-next.3` (the Core's answer is at the end of that file); the app's part is Turn 5
**Requested:** by the Navigator on 2026-12-24, using personas after alpha.45.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, in the same commit as the build.

## Friction

In a Journey's conversation a person can say which persona answers a message: the button fixes one, an `@` names one for a
single message (DS-007). In a persona's own conversation they cannot. The Navigator's case: they asked the AI Engineer
something, the answer was hard to follow, and they wanted the teaching persona to explain what the AI Engineer had just said.
Today the only ways are to copy the answer into the teacher's own conversation, losing the question and the thread, or to
carry it to a Journey (**Carry to a Journey…**, DS-005) just to have a second voice there.

## What Is Wanted

In a persona's conversation, the person can name another persona for one message, and that persona answers it with the
conversation in front of it, the first persona's answer included. The next message goes back to the persona the conversation
belongs to.

The same gesture the Journey's conversation has, the `@`, so nothing new is learned: `@professora explain what he just said`.

## Decisions (the Navigator, 2026-12-24)

Captured with four open, answered the same day ("1. @ só, 2. a da conversa, 3. vai para a dona da conversa, 4. só responda").

1. **The `@` only.** D6 of DS-007 is reversed for the `@` alone: in a persona's place, naming another persona by id calls it for
   that message. The button (who answers the whole conversation) stays absent there, because the conversation belongs to its persona.
2. **The conversation's desk.** The called persona answers at the desk of the persona the conversation is held to, where the files
   the question is about are. The answer's header says whose voice it is, as the change-of-speaker label already does.
3. **What is learned stays with the owner.** The Mirror's learning from the conversation files what it learns under the persona the
   conversation is held to, as today; the called persona is a supporting voice. This keeps the Core's learning pass as it is.
4. **The called persona only answers.** It writes nothing at the desk: not the journal, nor the agreements, nor the briefing. The
   desk records only what its own persona did.

## Read Before Capturing (2026-12-24), Not Run

- `docs/project/roadmap/cv-015-personas-beside-journeys/ds-007-choose-who-answers/plan.md`, D6: the rule above, and "an `@` in a
  steer stays text" for the same reason.
- The Core's `deliverMirrorContext` (v0.45.0-next.2): `namedPersona` beside `personaId` is refused as `invalid_request`; with
  `personaId` the Core holds that persona for the turn and routes nothing. So the app cannot name a second persona in a held
  conversation with the Core as it is. This is a Core change, in the Journey `mirror-core`, with its own authorization.
- The Core's learning pass for a held conversation forces the persona it files a memory under to the held persona (RS014, CR241),
  which is what decision 3 keeps: that part of the Core does not change.
- `src/domain/personaChoice.ts` (`turnNamedPersona`): in a persona's place a mention is text (`inPersonaPlace`); that is the
  app's side of D6.
- Not read: how a held conversation is kept in Pi's session and in the Mirror when two personas speak in it, and what the
  desk's journal says about a turn it did not answer.

## Acceptance

- In a persona's conversation, `@<id>` of another persona makes that persona answer that message, with the earlier turns in
  front of it; the line above the composer says who will answer, and the answer is signed by that persona.
- The message after goes back to the persona the conversation belongs to, with no button or choice to undo.
- A persona that does not exist stays text; an `@` of the persona the conversation is already held to answers as an ordinary
  message.
- What the Mirror learns from a turn answered by another persona is filed under the conversation's persona, and the first
  persona's journal records nothing it did not do.
- Journeys' conversations, their button and their `@` are unchanged.
- Seen in a dev build by the Navigator with a rehearsal home and the Core release that carries it, never the production home.

## Falsifier

The called persona's answer is signed or remembered as the first persona, or the next message is answered by the called persona
without being asked, or the called persona writes at the desk, or a Journey's conversation changes.

## Built (2026-12-26), Validated and Closed

Turn 5 of RS045, on branch `rs045-turn-5-call-a-persona`: `0e922a30` pins the Core to the published preview
`mirror-mind@0.45.0-next.3` (C12 as CR247) on that branch only, by the Navigator's word, and `0f9a7856` builds the CR. The
Navigator accepted three recommendations: the called persona is told in the turn that it writes nothing at the desk, and the
manual says that is an instruction, not a lock; a waiting message keeps the persona its `@` called, while a steer's `@` stays
text; the line above the composer is the one Journeys already have.

- **The `@`.** `mentionablePersonas` (`src/domain/personaMention.ts`) gives a persona's place every persona but its own, so the
  list over the composer, the line "<name> answers this message" and the `@` read for a turn leave out the place's persona,
  whose `@` stays an ordinary message. `turnNamedPersona` (`src/domain/personaChoice.ts`) takes `heldPersona` in place of
  `inPersonaPlace`: there only the `@`, or a waiting message's `@`, names a persona; the button has no say.
- **The turn.** `context_request` (`src-tauri/src/mirror_context.rs`) sends `namedPersona` beside `personaId` when the `@`
  called another persona, and `personaId` alone for an `@` of its own. The answer is signed by the persona the Core delivered,
  through the speaker label every conversation already draws.
- **Decision 4.** The persona's envelope (`createMirrorRuntimePrompt`, `src/agent/piProcessStream.ts`) adds two lines when a
  persona was called (`calledPersona` in the packet): it was called for this message, the conversation stays with its
  persona, and it writes nothing at the desk, neither the journal, nor the agreements, nor the briefing.
- **Manual.** `guide/personas.md` gains "Can I call another persona in a persona's conversation?", and loses "in a persona's
  own place an `@` is only text"; its Portuguese pair the same, hash taken again.
- **Tests.** `rs045Cr422CallAPersonaInAPersonasConversation.test.ts` (seen red first); three DS-007 tests that pinned D6 as it
  was now pin the reversal; two Rust tests for the request (the call one seen red first); a real-host test
  (`real_host_a_persona_called_in_a_persona_conversation`) against next.3: a called persona reaches the no-key boundary beside
  the held one, an unknown one is `unknown_persona`, a mismatch is `persona_mismatch`, and an `@` of its own and a turn with no
  `@` are ordinary held turns. It was written after the change, so its red was not seen.
- **Verification**, clean environment on the branch: vitest 555 files, 4831 passed; `npm run build`; `cargo test` 808 passed;
  the 20 real-host tests on the materialized next.3 runtime passed.

## Not Done

- The Navigator validated it in four steps on the rehearsal home `cv017-ds002`: the list without the place's persona, the line, Teacher's signature, the desk's journal unchanged, and the next message back to Coach. He accepted the instruction to the agent as it is.
- The desk is not locked against the called persona; a model that ignores the envelope could still write there.
- Whether a desk's journal says anything of a turn its persona did not answer is left to the agreement, unchanged.

[< RS045](index.md)

# CR422: Call Another Persona Inside a Persona's Conversation

**Status:** captured 2026-12-24, its four decisions taken by the Navigator the same day; nothing built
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

## Not Done

- Everything: nothing is built. The Core's part is not requested yet: it is one change, `deliverMirrorContext` accepting
  `namedPersona` beside `personaId` and answering as that persona with no routing call, the held Conversation kept; it is
  asked of the Journey `mirror-core` with the Navigator's word there, as C11 was. Whether the called persona's turn is
  forbidden to write at the desk is the app's, through the turn's tools and the briefing it is given, and is for the build to settle.

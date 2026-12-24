[< RS045](index.md)

# CR422: Call Another Persona Inside a Persona's Conversation

**Status:** captured 2026-12-24; nothing built
**Difficulty (estimated):** medium to large: it reverses one approved decision of the app (DS-007 D6) and needs a change in the Core, so it is two pieces, one in each; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

## Decisions This Asks Of The Navigator

This CR is captured with these open on purpose; they were not guessed.

- **D6 of DS-007 is reversed here.** It said, as approved on 2026-12-23: "in a persona's place the persona is already
  answering, so there is no button and an `@` there is text". Calling a second persona is the exact case that rule left out.
  Does the `@` mean this in a persona's place, only for a persona named by its id, and does the button (who answers for the
  whole conversation) stay absent there? The CR proposes the `@` only, because a persona's conversation belongs to it.
- **Whose conversation, and whose desk.** A persona's conversation runs at its desk and is held to it. A turn answered by
  another persona is that persona's voice in this conversation: does it work in the first persona's desk (where the conversation
  lives), or in its own? The CR proposes the conversation's desk, since the files the question is about are there, and says
  so in the answer's header.
- **Who the answer is signed by, and who it is remembered as.** The transcript already draws a change of speaker
  (the label under the header on every turn where who answers changes). What the Mirror learns from the conversation goes today
  to the persona it is held to; a memory born in the teacher's turn would be filed under the AI Engineer.
- **What the called persona may do.** It answers; it does not change the first persona's journal, agreements or briefing. The
  CR proposes that, and the Navigator says if a called persona may write at the desk.

## Read Before Capturing (2026-12-24), Not Run

- `docs/project/roadmap/cv-015-personas-beside-journeys/ds-007-choose-who-answers/plan.md`, D6: the rule above, and "an `@` in a
  steer stays text" for the same reason.
- The Core's `deliverMirrorContext` (v0.45.0-next.2): `namedPersona` beside `personaId` is refused as `invalid_request`; with
  `personaId` the Core holds that persona for the turn and routes nothing. So the app cannot name a second persona in a held
  conversation with the Core as it is. This is a Core change, in the Journey `mirror-core`, with its own authorization.
- The Core's learning pass for a held conversation forces the persona it files a memory under to the held persona (RS014, CR241),
  which is the third decision above.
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
- What the Mirror learns from a turn answered by another persona is filed as the Navigator decides above, and the first persona's
  journal records nothing it did not do.
- Journeys' conversations, their button and their `@` are unchanged.
- Seen in a dev build by the Navigator with a rehearsal home and the Core release that carries it, never the production home.

## Falsifier

The called persona's answer is signed or remembered as the first persona, or the next message is answered by the called persona
without being asked, or a Journey's conversation changes.

## Not Done

- Everything: nothing is built. The Core's part is not requested yet.

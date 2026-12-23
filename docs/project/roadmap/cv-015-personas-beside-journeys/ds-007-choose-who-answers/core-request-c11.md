[< CV-015.DS-007](index.md)

# Request to the Mirror Core: A Named Persona for a Journey's Turn (C11)

**From:** the Journey `mirror-desktop` (Nautilus App), CV-015.DS-007, TS-1.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-23, with DS-007's plan.
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives the word there.
Nothing in the Core was touched from the app's Journey.

## Why the Core is asked

The app lets the person choose which persona answers in a Journey's conversation, for the conversation or for one message.
The choice is the person's word, not an inference, and it must reach the turn with the Journey's context kept. Today a
host's turn cannot carry it:

- `deliverMirrorContext` (`ts/src/mirror/deliverContext.ts`) takes `journeyId` or `personaId`, refuses both together, and
  accepts `personaId` only for a Conversation held to that persona (`assertHeldPersona`, `persona_mismatch`).
- A held persona (`heldPersona`, CR237) drops the Journey layer and brings the desk's briefing and the panorama, which
  belong to a persona's own conversation.
- The doorman's delta (`runDelta`, `ts/src/mirror/doorman.ts`) has only the router (`routeTurnPersona`, CR203) or the held
  persona. The full load already honours a named `persona` (`resolveMirrorDefaults`), which the host call never passes.

## The change

| # | Change | Today, on the Core's `main` at `61d44307` |
|---|--------|--------------------------------------------|
| C11 | **A persona named for one turn of a Journey's Conversation.** `deliverMirrorContext` accepts an optional `namedPersona` beside `journeyId` (never beside `personaId`). The persona must exist (`identity` layer `persona`); an unknown id is `unknown_persona`, refused before the database is opened for writing. On a delta, the turn's persona is the named one and no routing call is made; its section is delivered when the Conversation does not hold it yet or holds an older text, as today. On a full load it is passed as `persona`, so `resolveMirrorDefaults` takes it. The Journey layer, the sticky defaults and the recording of the turn's persona (C8) work as for a routed turn. The persona briefing and the panorama are not delivered (they stay a held turn's). The routing ledger gets no row for the turn; whatever the Core records of a turn's persona says its source was `named`. A request without `namedPersona` is answered exactly as today. | `DeliverMirrorContextRequest` has `sessionId`, `prompt`, `journeyId`, `personaId`; `runDelta` routes unless `heldPersona`; `runFull` passes the caller's `persona` through `runMirrorLoad` only from the terminal. |

## Acceptance, as the app will check it

```text
Given a Journey's Conversation in Mirror Mode
When deliverMirrorContext is called with journeyId and namedPersona strategist on an ordinary turn
Then the delta's line says "persona: strategist", the strategist's section is delivered if not held yet,
the router is not called, and the Journey layer is the Conversation's

Given the same Conversation, on its first turn (full load)
When deliverMirrorContext is called with journeyId and namedPersona strategist
Then the folder carries the strategist and the Journey, and the router is not called

Given a Conversation that already holds the strategist's current section
When the next turn names strategist again
Then the section is not delivered again

Given namedPersona with an id that is not a persona
When deliverMirrorContext is called
Then it is refused with unknown_persona and nothing is written

Given namedPersona together with personaId
When deliverMirrorContext is called
Then it is refused with invalid_request

Given a request with no namedPersona
When deliverMirrorContext is called
Then the answer and the writes are exactly today's, the routing call included

Given a turn with namedPersona
When the ledger is read
Then it has no persona-routing row for that turn, and the persona recorded for the turn says its source was named
```

## What the app does with it

The Rust turn's `context_request` (`src-tauri/src/mirror_context.rs`) adds `namedPersona` to a Journey's request only when
the person chose one, by the composer's button for the conversation or by `@` for the message. A persona's turn keeps
sending `personaId` alone. The persona the Core answers (`persona_context`, CR204) is the one the app certifies into the
message, so the signature follows what was delivered, not what was asked.

## Delivery

A Refinement Story proposed as RS016 "A Named Persona for a Journey's Turn", with one Change Request, numbered by the Core
when captured (its next free number is CR244). C11 is built on top of C10: RS015 is merged into the Core's `main` first, at
the Navigator's word, and C11's short branch is cut from it; or, if RS015 stays open, the branch is cut from
`rs015-specific-conversations` at `34716907`. Test first, the Core's gates in a clean environment; merged with `--no-ff`
when the Navigator closes it; not released, not pushed. The app pins the branch's commit as a dev pin. C11 joins the one
Core release the CV waits for; that release, and the official pin in the app, are their own act.

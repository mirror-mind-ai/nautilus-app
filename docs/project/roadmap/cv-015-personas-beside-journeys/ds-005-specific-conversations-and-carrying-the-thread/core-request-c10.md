[< CV-015.DS-005](index.md)

# Request to the Mirror Core: Specific Conversations for a Held Persona (C10)

**From:** the Journey `mirror-desktop` (Nautilus App), CV-015.DS-005, TS-1.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-22, with DS-005's plan.
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives the word there.
Nothing in the Core was touched from the app's Journey.

## Why the Core is asked

A persona holds a conversation of its own (RS012), works at a desk with a briefing (RS013) and knows the territory
(RS014), all on the Core's `main` at `61d44307`, not released. The app now lets the person open more than one conversation
with a persona and delete one behind the Core's backup, as in a Journey, and carry a persona's conversation into a Journey
as a new conversation prepared from it. Two Core calls still know only Journeys.

The CV named C10 as four calls accepting a persona subject: `listJourneyConversations`, `inspectConversation`,
`renameConversation` and `deleteConversation`. Read against the app's code, two are not needed: the app renames its own
conversations in its catalog, never through the Core, and every Conversation held to a persona is made by a host, so the
app has no Mirror history of a persona to list (the app's plan, D4). C10 keeps two changes.

## The two changes

| # | Change | Today, on the Core's `main` at `61d44307` |
|---|--------|--------------------------------------------|
| C10a | **Delete a Conversation held to a persona.** `deleteConversation` accepts exactly one of `journeyId` or `personaId`, as `ensureConversation` does since CR236. With `personaId`: the persona must exist; the Conversation must have no Journey and hold that persona (`metadata.held_persona`); anything else is `conversation_unavailable`, a Journey's Conversation and another persona's included. The rest is today's: the migration check, the verified backup, the records deleted in one transaction, the sessions closed, the backup removed if nothing was deleted. The receipt names the subject it was given (`personaId` instead of `journeyId`). Both or neither subject is `invalid_request`. A Journey's deletion answers as today. | `deleteConversation` (`ts/src/conversation/hostCalls.ts`) takes `{conversationId, journeyId}`, calls `requireJourney` and refuses a Conversation whose `journey` differs; `ensureSubject` already reads exactly one of the two for `ensureConversation`. |
| C10b | **Say which persona holds a Conversation.** `inspectConversation` answers `personaId` beside its fields: the held persona from the Conversation's metadata, or `null` for any Conversation that holds none, a Journey's included. Nothing else changes in its request or answer. | `inspectConversation` (`ts/src/conversation/hostReads.ts`) answers `conversationId`, `journeyId`, `title`, `startedAt`, `endedAt`, `messageCount`. |

## Acceptance, as the app will check it

```text
Given a Conversation held to the persona strategist
When deleteConversation is called with its id and personaId strategist
Then it is deleted behind a verified backup, its sessions are closed, and the receipt names personaId strategist

Given the same Conversation
When deleteConversation is called with personaId coach, or with a journeyId
Then it is refused with conversation_unavailable and nothing is deleted or backed up

Given a Journey's Conversation
When deleteConversation is called with a personaId
Then it is refused with conversation_unavailable
And when it is called with its journeyId, it is deleted and answered exactly as today

Given a request with both journeyId and personaId, or neither
When deleteConversation is called
Then it is refused with invalid_request

Given a Conversation held to strategist, a Journey's Conversation and an older one with no subject
When inspectConversation is called on each
Then personaId is strategist, null and null, and every other field is as today
```

## What the app does with them

- **C10a:** deleting a persona's specific conversation sends `personaId` for each of its generations' Mirror
  Conversations, through the same pending deletion a Journey's uses (CR363). A Journey's deletion keeps sending
  `journeyId`; the app's tests pin it.
- **C10b:** carrying a persona's conversation into a Journey checks that the Core names that persona as the holder of the
  source Conversation, beside the app's own check against the persona's thread, before the new conversation is created.
  The new conversation's agent then recalls the source by id, which the Core's recall already allows.
- **C10b, found while building (2026-12-22):** a persona's own specific conversation is checked by its holder too. After
  the app provisions a conversation, and after it resets one, it confirms the Mirror Conversation it was given; a
  Journey's is confirmed in the Journey's catalog, which refuses a persona's key, so a persona's is confirmed by
  `inspectConversation` naming the persona. Without C10b no specific conversation of a persona can be created.

## A finding beside the request

Not asked, recorded: the `persona` column of `memories` in this installation holds 41 distinct values, of which 22 are not
a persona the Mirror keeps (`engineer` with 500 memories, the Software Engineer's older id; `Espelho` with 73; `mirror`,
`ariad`, `builder`, the text `null`, `◇ product-designer` and others), written by older extractions. The app's persona
Memory reads the exact id and shows none of them. Whether to reconcile them is the Core's to decide.

## Delivery

A Refinement Story proposed as RS015 "Specific Conversations for a Held Persona", with one Change Request for each change,
numbered by the Core when captured (its next free number is CR242). A short branch cut from the Core's `main` at
`61d44307`, test first, the Core's gates in a clean environment; merged with `--no-ff` when the Navigator closes it; not
released, not pushed. The app pins the branch's commit as a dev pin. With C10, C1 to C10 are all on the Core's `main`, and
the one Core release the CV waits for can be cut; that release, and the official pin in the app, are their own act.

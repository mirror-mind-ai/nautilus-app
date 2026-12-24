[< CV-015.DS-003](index.md)

# Request to the Mirror Core: The Territory for a Held Persona (C7 and C9)

**From:** the Journey `mirror-desktop` (Nautilus App), CV-015.DS-003, TS-1.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-22, with DS-003's plan.
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives
the word there. Nothing in the Core was touched from the app's Journey.

## Why the Core is asked

A persona holds a conversation of its own (RS012) and works at a desk with a briefing (RS013), both on
the Core's `main` at `9c852ddc`, not released. Inside a Journey the agent knows much about one thing; a
persona at its desk should know a little of everything the person carries. Today its context has no
view of the Journeys, and its conversation is never learned from, so nothing said at the desk returns to
the Journey it concerns. The CV's line C8 (the persona per turn in message metadata) is proposed to
leave this story for lack of a reader (the app's plan, D5); if the Navigator keeps it, the app will add
it here.

## The two changes

| # | Change | Today, on the Core's `main` at `9c852ddc` |
|---|--------|--------------------------------------------|
| C7 | **A panorama in a held persona's context.** On a turn that holds a persona (CR237), the context carries a section `panorama` right after `persona_briefing/<id>` (or after `persona/<id>` when there is no briefing): one opening line, then the Journeys in motion drawn as the Journey tree. In motion means a `**Status:**` of `active`, or no Status line at all; every other status is left out. Each line: the name (as `buildJourneyTree` reads it), the id in backticks, the `**Stage:**` cut at 160 characters and the `## Description` cut at 120, each only when present; a child whose parent is not in motion is drawn as a root; the tree's own order. On a full load it is always delivered; on a delta, only when its fingerprint differs from the one the session holds under a new metadata key `doorman_panorama`, headed as a revision that replaces the earlier one (CR206's form). `forgetDoormanDelivery` clears the key. Never on a Journey turn, never for a persona the doorman routes, never on a turn with no subject, never on a terminal turn. No call changes: `deliverMirrorContext` keeps its request and answer. | `loadMirrorContext` (`ts/src/mirror/context.ts`) loads the held persona's prompt and briefing and no Journey layer; `runDelta` (`ts/src/mirror/doorman.ts`) tracks prompts and briefings by fingerprint under `doorman_personas` and `doorman_persona_briefings`. `buildJourneyTree` (`ts/src/journey/journeyTree.ts`) already reads name, status, stage, description and parent; `journeyDto` (`orchestration.ts`) reads a missing Status as `unknown`. |
| C9 | **Learning from a held persona's conversation, each memory sent to its Journey.** `learnFromConversations` selects, beside today's, the host's conversations that have no Journey and are held to a persona (`metadata.held_persona`), with the same idle rule, watermark, pieces and failure count; a conversation with neither a Journey nor a held persona is never selected. For a held piece only, the extraction prompt gains a section listing the Journeys in motion (C7's rule), flat, one line each (`- <id>: <name>. <description cut at 120>`), with the rule that the model names the id of the one a memory concerns only when it clearly concerns one, else null. A memory is filed under the named id only when it is in that list, else under no Journey; its persona is always the held persona, whatever the model says; its conversation is the held conversation. Tasks from the same piece follow the same rule. A Journey conversation's piece, and the terminal's `runConversationExtraction`, do not change, the prompt's bytes included. | `learnFromConversations` (`ts/src/conversation/learnFromConversations.ts`) selects `c.interface = ? AND c.ended_at IS NULL AND c.journey IS NOT NULL`; `runConversationExtraction` returns at once without a Journey; `EXTRACTION_PROMPT` (`ts/src/extraction/prompts.ts`) asks for `"journey": "slug or null"` with no list of Journeys. In production no conversation is held to a persona yet, so nothing old is learned when this ships. |

The exact words the app proposes for the panorama's opening line and the extraction's section are in
the app's plan, appendix; the Core settles them in its own review and the app follows.

## Acceptance, as the app will check it

```text
Given a home with active Journeys, one with no Status line, one paused and one completed
When a held persona's full turn is delivered
Then the context carries the panorama after the persona's briefing,
  with the active ones and the one with no Status line, drawn as their tree, and not the paused or completed ones

Given that conversation
When the next delta runs with no Journey changed
Then it carries no panorama
And after a Journey's Stage changes, the next delta carries the panorama once, headed as a revision

Given a compaction reported by forgetMirrorContext
When the next turn runs
Then it is full and carries the panorama

Given a Journey turn, a turn with no subject, or a persona routed by the doorman inside a Journey
When deliverMirrorContext runs, full or delta
Then no panorama is in the context

Given a held persona's conversation of the host's interface, idle past the rule, with four messages after its watermark
When learnFromConversations runs without a key
Then it refuses with no_key, because it found work; and with a key, it learns that piece

Given a conversation with no Journey and no held persona
When learnFromConversations runs
Then it is not selected

Given a held piece whose extraction names a Journey in motion for one memory, a completed Journey for another and none for a third
When the memories are written
Then the first is filed under that Journey, the second and the third under none,
  each with the held persona and the held conversation

Given a Journey conversation's piece
When its extraction prompt is built
Then it is byte for byte the prompt the Core builds today
```

## What the app does with them

- **C7:** nothing in the app's code: the panorama reaches the agent in the block the app already
  passes. The app's tests pin that a Journey turn's request is unchanged; the Navigator sees the
  panorama work in the dev app, since the real host cannot deliver a context without a key.
- **C9:** the app's learning pass is unchanged (same call, same request). The Journey's Memory view
  shows a memory born at a persona's desk with the persona's name and opens the persona's place. A
  real-host test proves that the pass finds a held conversation's work by its `no_key` refusal.

## A finding beside the request

Not asked, recorded: for a Journey conversation, the host's `learnPiece` files a memory under any slug
the model names, unchecked, where the terminal's extraction keeps only a slug a Journey has
(`journeyToFile`). C9 checks the held piece's slugs against the list; whether the Journey piece should
be checked too is the Core's to decide.

## Delivery

A Refinement Story proposed as RS014 "The Territory for a Held Persona", with one Change Request for
each change, numbered by the Core when captured (its next free number is CR240). A short branch cut from
the Core's `main` at `9c852ddc`, test first, the Core's gates in a clean environment; merged with
`--no-ff` when the Navigator closes it; not released, not pushed. The app pins the branch's commit as a
dev pin until the Core's one release after C10.

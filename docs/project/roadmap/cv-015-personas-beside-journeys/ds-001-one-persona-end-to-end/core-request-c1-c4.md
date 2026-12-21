[< CV-015.DS-001](index.md)

# Request to the Mirror Core: Persona Conversations (C1 to C4)

**From:** the Journey `mirror-desktop` (Nautilus App), CV-015.DS-001, Part 2, TS-6.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-21, after the Navigator validated Part 1 in the dev app.
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives
the word there; each Core change needs its own authorization, and nothing in the Core was touched from
the app's Journey.

## Why the Core is asked

The app lets a person talk with a persona, in a conversation held to that persona and not to any
Journey. Part 1 proved, with no Core change, that the sync between Pi, the app and the Mirror bears a
second kind of subject. It did so by borrowing a fixture Journey (`fixture-persona-<id>`) in a rehearsal
home, which the Core accepted as an ordinary Journey. That borrowing is the part to be replaced: a
persona conversation should be a first class row of the Mirror, with no Journey, and a seam in the app
that forgets to branch should be refused by the Core, not land on a Journey.

## The four changes

| # | Change | Today, in `mirror-mind@0.45.0-next.1` |
|---|--------|----------------------------------------|
| C1 | `ensureConversation` accepts a persona subject. It writes a Conversation with `journey` empty and `persona` set, marked with the host authority (`journey_authority = HOST_JOURNEY_AUTHORITY`, CR216), after checking that the persona exists. A second call returns the same Conversation. | It calls `requireJourney` and refuses `unknown_journey` (`ts/src/conversation/hostCalls.ts`). |
| C2 | `appendConversationMessages` accepts a persona subject and checks it against the Conversation's persona, refusing a mismatch as it refuses `journey_mismatch` today. | It requires `journeyId` (`ts/src/conversation/append.ts`). |
| C3 | `deliverMirrorContext` accepts a held persona: the doorman does not route away from it, no Journey layer is loaded, and the answer names the persona as it does today. | It declares `journeyId?: string \| null`; a null already loads no Journey layer, but the doorman still routes and there is no way to hold a persona (`ts/src/mirror/deliverContext.ts`, `doorman.ts`, `personaRouter.ts`). |
| C4 | The reserved prefix stays refused as a Journey slug on every path that can create or rename a Journey, pinned by tests. | `addJourney` and the rename already refuse `persona--` (a double hyphen fails `isKebabSlug`, `ts/src/util/slug.ts`), and the terminal's `journey create` uses the same check. Not checked: `mirror identity set journey`, seed and import. |

## Acceptance, as the app will check it

```text
Given an existing persona and no Journey
When ensureConversation is called with that persona as subject
Then one Conversation exists with journey empty, the persona set and the host authority mark,
  and a second call returns the same Conversation

Given that Conversation
When messages are appended with the same persona as subject
Then they are accepted; with another persona, or with any Journey, they are refused

Given a persona that does not exist
When ensureConversation is called with it as subject
Then it is refused and nothing is written

Given a held persona and no Journey
When deliverMirrorContext runs for an ordinary turn
Then the answer names that persona, no routing call moves it, and no Journey layer is in the context

Given a slug beginning with the reserved prefix
When a Journey is created or renamed to it, through a call, the terminal, seed or import
Then it is refused, and nothing is written

Given every existing Journey conversation path
When the Core's suites run
Then they pass unchanged
```

## What the app needs back

The app decides nothing about the shape of the subject: a `personaId` beside an absent `journeyId`, or one
`subject` field, is the Core's design. The app needs three things whichever shape is chosen:

- **The receipt names the persona, not a Journey.** Today the app checks that `ensureConversation` returns
  the `journeyId` it sent, and that an append receipt carries the Journey it sent (`mirror_host_bridge.rs`,
  `ensure_conversation_using`; `main.rs`, `append_about_core_journey`). For a persona it will check the
  persona the same way, so the receipt must carry it.
- **A refusal that says why.** `unknown_persona` and a persona mismatch should be errors the host passes
  through by name, as `unknown_journey` and `journey_mismatch` are, so the app can show a plain sentence.
- **The same idempotence.** The app calls `ensureConversation` once per session id and may call it again
  after a restart; it must find the same Conversation.

## What Part 1 learned that the Core may want to know

- **The Core already accepts a null `journeyId` in `deliverMirrorContext`.** Part 1 relies on it: the
  persona's turn asks with no Journey, and the app reads the persona from the answer. In Part 1 the
  doorman still routes in that conversation, so an answer may be signed by another persona. C3 closes that.
- **The fixture Journey slug is `fixture-persona-<id>`**, not `persona--<id>`, because the Core refuses a
  double hyphen in a Journey slug. That refusal is what C4 pins; the app's key for a persona subject is
  `persona--<id>`, kept in the app's own files and never sent to the Core after the swap.
- **A persona Conversation reaches readers that expect a Journey.** Two are known: the learning pass
  (`learnFromConversations`), which in Part 1 read the fixture's Conversation like any other, and the
  close tail. A Conversation with no Journey must not make either fail. Whether its memories carry a
  Journey is DS-003's question (memory tagged by the Journey it concerns), not this request's.
- **Out of reach on purpose.** The listing, inspect, rename and delete calls stay Journey bound until
  DS-005 (C10). The app refuses a persona subject there and fails closed.

## Out of scope

The panorama, the persona briefing identity layer (C5, C6), memory routing and the per turn persona
(C7 to C9), the desk path, and the conversation management calls (C10). A Core release is not asked
here: the app reaches the branch through a dev pin (TS-7), and the release comes before the story reaches
`main`.

## How it comes back to the app

- The Core work lands on a non `stable` branch of the Core checkout, test first, with the Core's gates,
  in a clean environment with a throwaway `HOME`, and is recorded in the Core's own workbench.
- The app embeds that branch through a dev pin in the worktree `~/.cache/nautilus-cv015` (TS-7). Its
  suites and Part 1's end to end tests must pass on it unchanged.
- The ignored real host test `real_host_holds_a_persona_conversation_under_its_fixture_journey`
  (`src-tauri/src/mirror_host_bridge.rs`) is the one that will change: after the swap it asks the Core for
  a persona subject directly and expects a Conversation with no Journey.
- Then TS-8 swaps the fixture for the real subject and deletes the fixture, and TS-9 proves that a persona
  key sent through an unbranched seam is refused and writes nothing to any Journey.

## Where the source texts are

- Story: `cv-015-ds-001-ts-6-the-core-holds-a-persona-conversation/index.md`
- The capability's Core change list (C1 to C10): `../index.md`
- The Core's reading of the terrain: the exploration's `technical-terrain.md`
- The plan and evidence of Part 1: `plan.md`, `test-guide.md`

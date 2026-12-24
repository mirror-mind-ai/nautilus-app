[< CV-015](../index.md)

# CV-015.DS-007 - Choose Who Answers

**Status:** 🔵 In progress. Approved on 2026-12-23 with D1 to D8 as proposed; TS-3's pins written (`98d9ee0c`); D4's token text and D5's joined turn settled the same day; US-1 and US-2 implemented on the branch (`9a5214df`, `9100b8b8`); US-1's steps 1, 2 and 4 to 8 passed in the Navigator's hands; the @'s mark is a line above the composer, as the Navigator accepted; TS-1 (the Core's C11, `12d18417`) and TS-2 (the dev pin on it) are built, and on 2026-12-24 the Navigator validated every step of both stories, who answers included; the DS waits for his word to be merged and closed. Planned in [the plan](plan.md), with [its test guide](test-guide.md).

Pulled on 2026-12-23 at the Navigator's word, right after DS-006 closed, and its design approved in the same conversation
("o botão fixa a persona na conversa até eu mudar, o × volta ao automático, e a @ resolvida pelo app vale para um turno").
Planned in [the plan](plan.md), with [its mockup](mockup.html) and the [request to the Core](core-request-c11.md).

---

## Outcome

In a Journey's conversation the person chooses which persona answers, instead of Mirror's routing: a button under the
composer fixes a persona for the conversation until the person changes it, its × gives the choice back to Mirror, and a
persona named with `@` answers one message alone. A turn with no choice is routed as today.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-007.TS-1](cv-015-ds-007-ts-1-the-core-takes-a-named-persona-for-a-journeys-turn/index.md) | The Core Takes a Named Persona for a Journey's Turn | Technical Story (Core) | `deliverMirrorContext` takes `namedPersona` beside `journeyId`: the persona answers, the Journey is kept, no routing call (C11) | 🟠 Implemented in the Core's `mirror-core` Journey (branch `rs016-named-persona`, `12d18417`), not merged |
| [CV-015.DS-007.TS-2](cv-015-ds-007-ts-2-the-dev-pin-follows-the-cores-c11-branch/index.md) | The Dev Pin Follows the Core's C11 Branch | Technical Story | The worktree embeds TS-1's commit, C10 included, and every suite and the real-host tests pass on it | 🟠 Implemented |
| [CV-015.DS-007.TS-3](cv-015-ds-007-ts-3-a-turn-with-no-choice-stays-as-it-is/index.md) | A Turn With No Choice Stays as It Is | Technical Story | Tests pin a Journey's and a persona's turn request, steering and the waiting messages before any change | 🔵 In progress |
| [CV-015.DS-007.US-1](cv-015-ds-007-us-1-fix-a-persona-for-the-conversation/index.md) | Fix a Persona for the Conversation | User Story | A button under the composer fixes a persona for the conversation until × gives the choice back to Mirror | 🟠 Implemented |
| [CV-015.DS-007.US-2](cv-015-ds-007-us-2-ask-one-persona-with-an-at/index.md) | Ask One Persona With an @ | User Story | A persona named with `@` answers that message alone, resolved by the app | 🟠 Implemented |

## Order

TS-1 is the Core's, under its own authorization in `mirror-core`, built on top of C10. TS-3's pins are written first in
the app and can start before TS-1. TS-2 needs TS-1's commit; US-1 needs TS-2; US-2 needs US-1's request field. The
Navigator validates once, at the end of the story.

## Done Condition

The Navigator, in the dev app, fixes a persona in a Journey's conversation and sees it answer turns of any subject, after a
relaunch too; gives the choice back with ×; names a persona with `@` for one message; and sees a conversation where nothing
is chosen routed as before.

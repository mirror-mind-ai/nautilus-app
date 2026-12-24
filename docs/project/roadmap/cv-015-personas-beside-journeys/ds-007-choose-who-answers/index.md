[< CV-015](../index.md)

# CV-015.DS-007 - Choose Who Answers

**Status:** ✅ Done on 2026-12-24. Merged into `main` as `3e165970` at the Navigator's word, the suite green on the merged result (549 files, 4766 passed with the 11 skipped aside, `tsc` clean, cargo 803 passed). Not pushed or released. In a Journey's conversation the person chooses who answers: a button (an `@`) fixes a persona for the conversation, an `@` names one for a message, and a persona's `@` is a pill that opens it. The Core's C11 (`12d18417`, branch `rs016-named-persona`, from `34716907`) was merged into the Core's `main` on 2026-12-24 (not released), and the dev pin still names its branch, which a release refuses.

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
| [CV-015.DS-007.TS-1](cv-015-ds-007-ts-1-the-core-takes-a-named-persona-for-a-journeys-turn/index.md) | The Core Takes a Named Persona for a Journey's Turn | Technical Story (Core) | `deliverMirrorContext` takes `namedPersona` beside `journeyId`: the persona answers, the Journey is kept, no routing call (C11) | ✅ Done (the Core's branch `rs016-named-persona`, `12d18417`, not merged) |
| [CV-015.DS-007.TS-2](cv-015-ds-007-ts-2-the-dev-pin-follows-the-cores-c11-branch/index.md) | The Dev Pin Follows the Core's C11 Branch | Technical Story | The worktree embeds TS-1's commit, C10 included, and every suite and the real-host tests pass on it | ✅ Done |
| [CV-015.DS-007.TS-3](cv-015-ds-007-ts-3-a-turn-with-no-choice-stays-as-it-is/index.md) | A Turn With No Choice Stays as It Is | Technical Story | Tests pin a Journey's and a persona's turn request, steering and the waiting messages before any change | 🔵 In progress |
| [CV-015.DS-007.US-1](cv-015-ds-007-us-1-fix-a-persona-for-the-conversation/index.md) | Fix a Persona for the Conversation | User Story | A button under the composer fixes a persona for the conversation until × gives the choice back to Mirror | ✅ Done |
| [CV-015.DS-007.US-2](cv-015-ds-007-us-2-ask-one-persona-with-an-at/index.md) | Ask One Persona With an @ | User Story | A persona named with `@` answers that message alone, resolved by the app | ✅ Done |

## Order

TS-1 is the Core's, under its own authorization in `mirror-core`, built on top of C10. TS-3's pins are written first in
the app and can start before TS-1. TS-2 needs TS-1's commit; US-1 needs TS-2; US-2 needs US-1's request field. The
Navigator validates once, at the end of the story.

## Done Condition

The Navigator, in the dev app, fixes a persona in a Journey's conversation and sees it answer turns of any subject, after a
relaunch too; gives the choice back with ×; names a persona with `@` for one message; and sees a conversation where nothing
is chosen routed as before.

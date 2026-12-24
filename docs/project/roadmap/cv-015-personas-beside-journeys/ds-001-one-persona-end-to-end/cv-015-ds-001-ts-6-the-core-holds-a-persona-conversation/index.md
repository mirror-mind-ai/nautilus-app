[< Parent](../index.md)

# CV-015.DS-001.TS-6 - The Core Holds a Persona Conversation

**Status:** ✅ Done. Implemented on the Core branch `rs012-persona-conversations` (cut from `main` `96496287`),
built as three changes, one commit each, by the Core's agent on 2026-12-21. Merged into the Core's
`main` with `--no-ff` as `18db7eb5` on 2026-12-21 at the Navigator's word ("Autorizo o merge da branch
na main"), and CR235 to CR237 closed `done` there (the Core renumbered its CR235 as CR245 on 2026-12-24) (`074072bb`). Not pushed and not released: it goes out
in the one Core release after C10. The notice to Mantenedor C about CR233 is still unsent.
**Type:** Technical Story (Part 2, built in the Mirror Core; can start in parallel with Part 1)

---

## Technical Story

In order that a persona conversation be a first-class row of the Mirror and never a disguised Journey,
As the Mirror Core embedded by the app,
I want its conversation calls and its context delivery to accept a persona subject, and its Journey
calls to refuse the reserved prefix,
So that the app can provision, feed and deliver a persona conversation, and a missed branch in the app
fails closed.

## Outcome

Four changes in the Core, C1 to C4 of the CV:

| # | Change | Today (0.45.0-next.1) |
|---|--------|------------------------|
| C1 | `ensureConversation` accepts a persona subject: it writes a Conversation with `journey` empty and `persona` set, marked with the host authority (`journey_authority = HOST_JOURNEY_AUTHORITY`, CR216), after checking the persona exists | calls `requireJourney`, refuses `unknown_journey` (`ts/src/conversation/hostCalls.ts`) |
| C2 | `appendConversationMessages` accepts a persona subject and checks it against the Conversation's persona, refusing a mismatch as it refuses `journey_mismatch` | requires `journeyId` (`ts/src/conversation/append.ts`) |
| C3 | `deliverMirrorContext` accepts a held persona: the doorman does not route away from it, no Journey layer is loaded, and the answer names the persona as today | declares `journeyId?: string \| null`; no way to hold a persona (`ts/src/mirror/deliverContext.ts`, `doorman.ts`, `personaRouter.ts`) |
| C4 | The reserved prefix stays refused as a Journey slug on every path that can create or rename a Journey, pinned by tests | already refused by `addJourney` and the rename for `persona--` (a double hyphen fails `isKebabSlug`, `ts/src/util/slug.ts`), which the terminal's `journey create` also uses; not checked: `mirror identity set journey`, seed and import |

The shape of the persona subject in the calls (a `personaId` beside an absent `journeyId`, or one
`subject` field) is decided in the Core's own design, with the app's needs written here. The prefix
constant is shared by agreement with TS-1, not by import.

## Acceptance Behavior

```text
Given an existing persona and no Journey
When ensureConversation is called with that persona as subject
Then one Conversation exists with journey empty, the persona set and the host authority mark,
  and a second call returns the same Conversation

Given that Conversation
When messages are appended with the same persona as subject
Then they are accepted; with another persona, or with any Journey, they are refused

Given a held persona and no Journey
When deliverMirrorContext runs for an ordinary turn
Then the answer names that persona, no routing call moves it, and no Journey layer is in the context

Given a slug beginning with the reserved prefix
When a Journey is created or renamed to it, through a call or the terminal
Then it is refused, and nothing is written

Given every existing Journey conversation path
When the Core's suites run
Then they pass unchanged
```

## Scope

- Built on a non-`stable` branch of the Core checkout on this machine, test first, with the Core's
  gates and release notes, in a clean environment with a throwaway `HOME`.
- Recorded in the Core's own workbench as well as here.

## Out Of Scope

- The panorama, the persona briefing, the per-turn persona, memory routing, the desk path, and the
  other conversation calls (C5 to C10).
- A Core release: TS-7 uses a dev pin; the release comes before the story reaches `main`.

## Validation

The Core's suites, plus a Core test per acceptance case. The app sees it through TS-7 to TS-9.

If the prefix chosen in the plan is `persona--`, C4 may need no code, only the tests that pin the
refusal and close the paths not yet checked.

## Amendment After the Core's Reading (2026-12-21)

See the amendment in [the request](../core-request-c1-c4.md): "persona set" in C1 is a metadata mark, not
the `persona` column, which holds the last persona that answered; C3 also turns off the Core's own Journey
search (session, pinned, similarity) and the writing of global patterns; and a third refusal, moving a
persona Conversation into a Journey, joins C1 and C2. The acceptance cases above stay; the Core adds its
own for the three corrections.

## Evidence: The Core Branch (2026-12-21)

The Core's agent read [the request](../core-request-c1-c4.md) against `main` (`96496287`) and built the
four changes on the branch `rs012-persona-conversations`, one commit per slice, no merge, no push:

| Commit | Change | What it delivers |
|--------|--------|------------------|
| `b6f61bc6` | CR245, formerly CR235 (C4) | The `persona--` prefix refused in `addJourney`, rename, `journey create`, `journey rename`, `identity set journey` and seed. Tests only, validated by mutation. |
| `a1714910` | CR236 (C1 and C2) | `ensureConversation` accepts `personaId`, refuses `unknown_persona` and `subject_mismatch`; the Conversation has `journey` empty and `held_persona` in its metadata, beside the host authority mark; append gains `schemaVersion` 1.1.0 with `persona_mismatch`; `rebindConversationJourney` refuses a persona Conversation. |
| `5fc756ac` | CR237 (C3) | `deliverMirrorContext` accepts `personaId`, refuses `persona_mismatch` before writing; a full turn holds the persona, resolves no Journey and writes no global patterns; the doorman runs and decides identity and shadow, and the delta does not route. |

The branch head `5fc756ac` is the commit the app's TS-7 pins. The Core's suite in a clean environment ran
4099 tests: 4095 pass and one fails, pre-existing and unrelated (`ts/test/runtime/diagnose.test.ts:320`,
on a newer Node). `DESKTOP_API_VERSION` stays 1: fields were added, none changed meaning. The three
corrections from [the request's amendment](../core-request-c1-c4.md) are in the plan the Core recorded,
and each shows in the commits above: the held persona is metadata, not the last-responder column; C3 turns
off the Journey search and the global patterns; and moving a persona Conversation into a Journey is refused.

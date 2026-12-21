[< Parent](../index.md)

# CV-015.DS-001.US-2 - The Persona Answers Every Turn

**Status:** ✅ Done as Part 2 of DS-001. Validated by the Navigator in the dev app on 2026-12-21: a
medical question in the Strategist's conversation came signed `◇ strategist`, a finance question kept
the Strategist, the turn settled with no error, and after restarting the app the question and its
answer were there. The code lives on the branch `cv-015-ds-001-one-persona-end-to-end` (`d9000361`),
which never reaches `main`; what it proved is carried by the official pin once the Core changes are
released.
**Type:** User Story (Part 2)

---

## User Story

As a person who wants to talk with one of my personas, not with a Journey,
I want every answer in a persona's conversation to come from that persona,
So that I choose the Role I talk with and keep talking with it.

## Outcome

In the persona's conversation, every answer is signed by that persona, whatever the subject of the
turn. The conversation opened on the skeleton in a rehearsal home is not carried over (a fresh
rehearsal home is used); from here on, the persona's conversation works in any home whose Core has the
changes, and is there again after a restart.

## Acceptance Behavior

```text
Given the Strategist's conversation on the real Core
When the Navigator asks about a subject another persona would be routed to
Then the answer still comes from the Strategist

Given a conversation with the Strategist
When the app restarts and the Navigator clicks the Strategist again
Then the same conversation is there

Given a Journey conversation
When a turn is sent
Then the doorman routes personas there as today
```

## Scope

- English copy for anything the swap changes on screen.
- The manual: on 2026-12-20 no page of `docs/manual/` covers personas (CV-019.DS-003 plans the user
  guide). If one exists when this story is built, it changes in the same commit, English first;
  otherwise the story's evidence says why no page changed.

## Out Of Scope

- Journal and Settings views (DS-004); specific conversations (DS-005).

## Validation

The Navigator opens the dev app on the dev pin, bound to a fresh rehearsal home, talks with the
Strategist across subjects, restarts, and opens a Journey to see it unchanged.

## Evidence (2026-12-21)

- **The hold, against the real Core.** `real_host_a_persona_turn_holds_the_persona` (in
  `mirror_context.rs`, on the dev pin) asks `deliverMirrorContext` for a persona turn's context
  exactly as `prepare_turn` does, with `personaId`. The held persona passes the Core's held check to
  the no-key boundary, a mismatched persona is refused by name (`persona_mismatch`) before anything
  is written, and a Journey turn still asks for its Journey and reaches the same boundary, so the
  doorman's routing in a Journey conversation is untouched.
- **The signature.** The Core's own C3 test proves a persona's turn delivers a block that signs
  `◇ estrategista` and makes no routing call; the app passes that block through unchanged, and the
  persona envelope (TS-4) names the persona and no Journey.
- **Restart.** `real_host_holds_a_persona_conversation` proves the same session finds the same
  persona conversation, so a restart resumes it.
- **No copy changed.** The swap (TS-8) and the fence (TS-9) changed no screen text; US-2 is the
  validation of the already-built turn flow, so no English copy changed.
- **The manual.** No page covers the persona conversation; the only mention of personas is the host's
  responsibility list in `docs/manual/technical/who-owns-what.md`, which is accurate and unchanged.
- **Suites on the dev pin, clean environment:** cargo 751 passed, 21 ignored; 13 real-host tests
  green; vitest 4477 passed, 11 skipped; `tsc` clean; `vite build` green.

## Validation (2026-12-21)

The Navigator validated Part 2 in the dev app on the dev pin, bound to the fresh rehearsal home
`~/Mirror Homes/cv015-personas-p2`: the Strategist held a medical question (signed `◇ strategist`),
held a finance question, settled with no error after the receipt fix, and the same conversation came
back after a restart. The binding was restored to `~/Mirror Homes/cv017-ds002` afterwards and the
rehearsal binding kept beside as `runtime-home.v2.json.cv015-personas-p2`. DS-001 itself stays open
on the branch until the Core changes are released and pinned officially.

## The Navigator's first pass found a defect (2026-12-21)

The Strategist answered a medical question and signed `◇ strategist`, but the turn's durable Mirror
delivery failed at the end with `mirror_append_invalid_receipt`. The Core had already written both
messages and returned a persona receipt (schema 1.1.0, `personaId`, no `journeyId`), while the
frontend's receipt pipeline still expected a Journey receipt, so it dropped the receipt and refused
the delivery. Fixed in `d9000361`, test first: a persona receipt now reads its subject as the persona
key through one helper, used by the parse, the two storage validations and `applyMirrorAppendReceipt`.

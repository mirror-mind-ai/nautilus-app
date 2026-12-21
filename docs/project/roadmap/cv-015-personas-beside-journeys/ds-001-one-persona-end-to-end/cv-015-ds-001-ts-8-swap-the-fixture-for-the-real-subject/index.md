[< Parent](../index.md)

# CV-015.DS-001.TS-8 - Swap the Fixture for the Real Subject

**Status:** ✅ Done as Part 2 of DS-001. Validated by the Navigator in the dev app on 2026-12-21, with
the persona conversation settling on the real Core. Built on the branch
`cv-015-ds-001-one-persona-end-to-end` (`e59f415a`); it never reaches `main`, which keeps the official
pin.
**Type:** Technical Story (Part 2)

---

## Technical Story

In order that the persona conversation rest on the real contract and the scaffolding leave no trace,
As the host bridge and the context seam,
I want the fixture's translation replaced by the persona subject of the Core changes, and the fixture
code deleted,
So that the Mirror row has the shape the design asks for and the skeleton's end-to-end tests pass on the
real Core.

## Outcome

- `mirror_host_bridge::ensure_conversation` and the append send the persona subject (TS-6's C1 and C2)
  instead of the fixture slug, and check the persona the Core returns.
- `mirror_context::prepare_turn` asks the Core to hold the persona (C3), so the doorman does not route
  away from it.
- The `persona-skeleton` feature, the fixture registration, the translation and the list filter for
  fixture slugs are deleted with their tests. A source guard shows no fixture name remains.
- The fence for rehearsal homes falls with the fixture: a persona conversation works in any home bound
  to a Core that has C1 to C3.
- A rehearsal home that ran Part 1 keeps its fixture Journey and Conversation as leftovers of a
  throwaway home; nothing migrates them.

## Acceptance Behavior

```text
Given the worktree on the dev pin with C1 to C4
When the Strategist's conversation is provisioned in a fresh rehearsal home
Then one Mirror Conversation exists with journey empty, the persona set and the host authority mark,
  and no fixture Journey exists

Given Part 1's end-to-end tests
When they run on the swapped code
Then they pass without change to their expectations about the three bodies

Given the app's source
When it is searched for the fixture's feature and slug
Then nothing is found
```

## Scope

- The swap at the bridge and the context seam, the deletion, the guard.

## Out Of Scope

- The fence test (TS-9) and the user-visible holding (US-2).

## Validation

Vitest and Cargo in a clean environment on the dev pin; a fresh rehearsal home read after a turn.

## Evidence (2026-12-21)

- **The bridge.** `ensure_conversation` and the append read the key through `read_subject` and send a
  persona as `personaId`, a Journey as `journeyId`; the append uses schema 1.1.0 for a persona and
  checks the receipt's `personaId`, as it checked a Journey's. The catalog, still a Journey tool until
  DS-005 (C10), refuses a persona key before any call, fail closed.
- **The context.** `prepare_turn` reads the subject and asks `deliverMirrorContext` to hold the persona
  (`personaId`) or the Journey (`journeyId`), never the fixture's null Journey.
- **The deletion.** The `persona-skeleton` feature, the `fixture` module (marker, registration,
  translation, list filter), `core_journey_for`, `core_journey_id` and `PERSONA_NOT_AVAILABLE` are
  gone, with their tests. A Rust source guard asserts no fixture name or feature remains, and the
  frontend's "the prefix appears nowhere else" guard stays green.
- **The fence fell.** `persona_desk` makes the desk without the rehearsal marker: a persona
  conversation works in any home bound to a Core with C1 to C3.
- **On the dev pin, clean environment:** vitest 4473 passed, 11 skipped (the fence test's four and the
  fixture's read case left with the feature); `tsc` clean; `vite build` green; cargo 751 passed, 17
  ignored, 3 warnings; the nine real-host tests pass, now including
  `real_host_holds_a_persona_conversation` (the seeded `strategist`, no Journey, the append receipt
  names the persona, and the reserved prefix refused as a slug) and
  `real_host_prepares_a_known_persona_and_refuses_an_unknown_one` without the marker.

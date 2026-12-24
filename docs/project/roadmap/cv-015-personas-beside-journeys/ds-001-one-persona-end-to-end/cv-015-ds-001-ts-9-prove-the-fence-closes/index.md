[< Parent](../index.md)

# CV-015.DS-001.TS-9 - Prove the Fence Closes

**Status:** ✅ Done as Part 2 of DS-001. Validated by the Navigator in the dev app on 2026-12-21, as the
fence's property held through the persona conversation. Built on the branch
`cv-015-ds-001-one-persona-end-to-end` (`2b8b19c6`); it never reaches `main`, which keeps the official
pin.
**Type:** Technical Story (Part 2)

---

## Technical Story

In order that a missed seam can never put a persona's conversation on a real Journey,
As the app's test suites against the real Core,
I want a test that sends a persona key on purpose through a seam that does not branch,
So that the fail-closed property of the design is shown, not assumed.

## Outcome

A persona key is passed to the Core as if it were a Journey id, on the provisioning path and on the
append path. The Core refuses it (`unknown_journey`, `journey_mismatch`, or the slug refusal of
`persona--`), the app reports the refusal, and no conversation, message or memory is written to any
Journey. The test runs on the dev pin and again on the official pin before the story reaches `main`.

## Acceptance Behavior

```text
Given a persona key on a seam that does not branch
When provisioning or delivery runs
Then the Core refuses it, the app says so,
  and no Journey has a new conversation, message or memory

Given a Journey slug beginning with the reserved prefix
When any path tries to create or rename a Journey to it
Then it is refused
```

## Scope

- The tests, in the app's Rust suite with a temporary home and the embedded Core.

## Out Of Scope

- Changing the Core's refusal messages.

## Validation

Cargo in a clean environment, on the dev pin and on the official pin.

## Evidence (2026-12-21)

- **The fence tests** live in `mirror_host_bridge.rs` as ignored real-host tests, each on a fresh
  marked home under a test folder.
- **Provisioning and append, on both pins.** `real_host_refuses_a_persona_key_sent_as_a_journey_on_provisioning_and_append`
  sends the persona key `persona--strategist` as a Journey id: `ensure_conversation_using` is refused
  `unknown_journey` and the app's error keeps the Core's reason; a raw `1.0.0` envelope with the key
  as `journeyId` is refused by the Core with `journey_mismatch`; the app reports a real refusal as
  `mirror_append_journey_mismatch` and records it; and the seeded Journey gains no conversation, no
  message (the proper append afterwards finds it empty and inserts both) and no memory, and no
  Journey is created for the key.
- **The held persona conversation, on the dev pin.** `real_host_keeps_a_persona_conversation_off_every_journey_when_a_seam_misses`
  refuses the raw `1.0.0` append with `journey_mismatch`, the Core refuses to rebind the persona
  Conversation onto a real Journey, and the app's catalog refuses the persona key before any call;
  the persona Conversation keeps no Journey and the proper append inserts both messages.
- **The reserved prefix as a Journey slug, on both pins.** `real_host_refuses_the_reserved_prefix_as_a_journey_slug_on_creation_and_rename`
  proves the refusal on the host's `addJourney` (reported as "Journey slug is invalid or already
  exists."), the terminal's `journey create` and `journey rename` on the embedded Core, and the app's
  briefing write (`identity set journey`), with the Journey tree unchanged each time.
- **Pins.** The two tests that need no persona contract pass on the dev pin (`5fc756ac`) and again on
  the official pin (`e0cf10c`) materialized in the shared checkout. On the dev pin: cargo 751 passed,
  20 ignored; 12 real-host tests green; vitest 4473 passed, 11 skipped; `tsc` clean; `vite build`
  green.

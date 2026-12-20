[< Parent](../index.md)

# CV-015.DS-001.TS-9 - Prove the Fence Closes

**Status:** 🟡 Planned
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

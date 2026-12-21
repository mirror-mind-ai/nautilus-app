[< Parent](../index.md)

# CV-015.DS-001.TS-2 - A Fixture Journey in a Rehearsal Home

**Status:** 🟡 Planned
**Type:** Technical Story (Part 1, temporary: deleted by TS-8)

---

## Technical Story

In order to prove the conversation sync with a persona subject before the Core accepts one,
As the Core-facing side of the Rust subject module, at the host bridge,
I want a dev-only fixture Journey to stand in for the persona subject in the two Core calls that
require a Journey, in a rehearsal home only,
So that the three bodies of a persona turn are real today, and the borrowed piece lives in one place
that TS-8 replaces.

## Outcome

- **The fence.** A Rust feature (proposed `persona-skeleton`) that release builds do not compile. With
  it, the dev app accepts a persona subject only when bound to a rehearsal home that opted in; otherwise
  provisioning refuses with a plain message and makes nothing.
- **The fixture Journey.** On the first open of a persona in such a home, the bridge registers a Journey
  `fixture-persona-<id>` with no project path, through the Core's existing `addJourney`, if it is
  missing. The pinned Core refuses the subject key itself as a slug (a double hyphen fails
  `isKebabSlug`), so the key and the fixture slug are different by construction.
- **One translation.** In `mirror_host_bridge`, `ensure_conversation` and the append read the subject
  through TS-1's module and, for a persona, send the fixture slug as `journeyId` and check the Journey
  the Core returns against the fixture slug. Every app file above the bridge (thread, catalog, run
  authority, journal, outbox) keeps the persona key.
- **Hidden from the Journey list.** The Journeys and Activity lists drop any Journey whose slug the
  subject module recognizes as a fixture.

## Acceptance Behavior

```text
Given a dev build with the feature, bound to an opted-in rehearsal home
When the Strategist's conversation is provisioned
Then the fixture Journey exists in that home, the Conversation belongs to it,
  and no app file outside the bridge names the fixture slug

Given a release build, or a home that did not opt in
When a persona's conversation is opened
Then it refuses with a plain message, and no Journey, thread or folder is made

Given the fixture Journey in the home
When the person looks at Journeys and Activity
Then it is not listed
```

## Scope

- The feature, the fence, the fixture registration, the translation and the list filter, test first.
- A test that fails if the release build compiles the fixture.

## Out Of Scope

- Any Core change.
- The fixture reaching `main`: TS-8 deletes it.

## Validation

Cargo with and without the feature, in a clean environment; the rehearsal home's database read after
the dev app opened a persona.

## Found While Pinning the Journey Turn (TS-5, 2026-12-21)

- The append checks the receipt's `journeyId` against the item's (`run_explicit_mirror_append_using`),
  as `ensure_conversation` checks the Journey the Core returns. The translation must apply at both
  ends of each call, request and answer, and TS-5's tests that refuse another Journey must stay green
  for Journey keys.
- Both calls now have a testable seam: `ensure_conversation_using` in `mirror_host_bridge.rs`, and
  `run_explicit_mirror_append_using` in `main.rs`, which already had one.

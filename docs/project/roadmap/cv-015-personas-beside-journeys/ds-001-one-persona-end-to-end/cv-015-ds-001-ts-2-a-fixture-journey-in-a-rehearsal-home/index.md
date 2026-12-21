[< Parent](../index.md)

# CV-015.DS-001.TS-2 - A Fixture Journey in a Rehearsal Home

**Status:** ✅ Done as Part 1 of DS-001. Validated by the Navigator in the dev app on 2026-12-21 ("Parte 1 Validada"), with the six steps of the test guide done. The code lives on the branch
`cv-015-ds-001-one-persona-end-to-end`, which never reaches `main`; what it proved is carried by Part 2.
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

## Evidence (2026-12-21)

- **The feature.** `persona-skeleton = ["development-channel"]` in `src-tauri/Cargo.toml`, outside
  `default`. No channel of `scripts/mirror_desktop_channel.mjs`, no npm script, no workflow and no
  script under `scripts/` passes it (`src/tests/cv015PersonaSkeletonFence.test.ts`). The dev app
  takes it by hand: the launcher passes extra arguments to `tauri dev`, so
  `npm run tauri:dev -- --features persona-skeleton`.
- **The fence.** A persona key is translated only with the feature and only when the bound home's
  root holds a regular file `rehearsal-home.json` (not a link, not a folder) whose JSON has
  `"rehearsal": true`. Otherwise the bridge refuses before any Core call, with "A persona's
  conversation runs only in a rehearsal home for now." or, without the feature, "A persona's
  conversation is not available in this build yet." Checked to bite: making the marker check always
  pass turned two tests red; the file was restored.
- **One translation point per call, at the boundary with the Core.** `core_journey_id`
  (`conversation_subject.rs`) gives the Journey the Core is asked about for a key;
  `core_journey_for` (`mirror_host_bridge.rs`) reads the bound home only for a persona key. What is
  sent names the fixture, what comes back is checked against the fixture, and the answer goes back
  to the app under the persona key.
- **Scope corrected.** This story said "the two Core calls that require a Journey". Reading the
  bridge showed the conversation catalog's list, inspect and rename also send a Journey and check
  the answer; without them a persona's conversation could be made but not listed or resumed. They
  are translated in the same place. Moving a conversation (`rebind-journey`, also the append's
  binding repair) and deleting one are never translated, and a persona key there is refused by the
  Core.
- **The append's receipt** goes back to the outbox under the persona key, because
  `mirrorAppendOutbox.ts` compares it with the turn's authority. A persona key the bridge refuses
  ends the append as `mirror_append_journey_unavailable`, with no failure record.
- **Registration.** The fixture is registered once, at the root, with no folder, through the Core's
  `addJourney`, after a `readJourneyTree` shows it missing.
- **Hidden.** The filter lives in `registry_from_tree`, in Rust and under the feature, rather than in
  the frontend: Journeys and Activity both derive from that registry, and the frontend keeps no
  fixture code.
- **Against the real Core.** The ignored test
  `real_host_holds_a_persona_conversation_under_its_fixture_journey` ran green against the pinned
  `mirror-mind@0.45.0-next.1` in a throwaway home: refused before the marker, registered once after
  it, the same conversation ensured twice for one session, an append accepted under the persona key
  and replayed idempotently, catalog and inspect answered under the key, the fixture held by the Core
  and absent from the app's registry, the raw `persona--estrategista` refused by `ensureConversation`
  and refused as a Journey slug by `addJourney`.
- **The TS-1 guard caught the agent.** The first Rust tests spelled the persona key literally and the
  guard failed naming the two files; the tests now ask the subject module for the key.
- **An existing source guard changed.** `mirrorConversationCatalog.test.ts` looked for the inspect
  check's exact text; it now looks for the same check against `core_journey_id`.

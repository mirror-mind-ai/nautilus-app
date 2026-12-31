[< RS035](index.md)

# CR446: A Message at the Composer's Limit Is Too Big for Mirror, and Retry Cannot Mend It

**Status:** captured 2026-12-31, decided by the Navigator the same day. Not started; the Navigator will say when to build it
**Difficulty (estimated):** medium: counting the limit in the unit Mirror counts is cheap and touches the composer, the draft, the queue and the paste path; marking a turn as deliberately left out of Mirror's copy is new state
**Driver:** Navigator
**Delivery:** none yet
**Manual:** none yet, because nothing changes in the app by this capture. If the build changes what the composer allows or says, the page of `docs/manual/` that names the message limit changes in the same commit, English first, then its Portuguese pair
**Requested:** by the Navigator on 2026-12-31, after the panel "Repair Mirror synchronization" stayed in a Conversation of this Journey and Retry did not clear it

## Friction

A Conversation of a Journey shows the panel **Repair Mirror synchronization** at every visit: "The local response is complete. This operation repairs only its secondary Mirror copy", with **Retry Mirror synchronization**, **Start new Conversation** and **Reset agent context**, and under them a raw code. Retry runs and the panel is unchanged. Nothing is lost locally, but the panel does not go away and nothing it offers can make it go away.

## What Was Read (2026-12-31)

All of it from the app's own records of the bound home, read only.

- **The turn:** `agent-run-2026-12-31T18:45:50.638Z`, one Conversation of the Journey `mirror-desktop`. The delivery was recorded as failed at 18:46:43Z in `mirror-append-failures.jsonl` with the reason `mirror_append_limit_exceeded`, `elapsedMs` 3: Mirror answered at once, with no timeout and no transient fault.
- **The queued item** (`mirror-append-outbox.json`, schema 1.1.0) holds two messages. The assistant's is 2,440 bytes. **The user's is 51,200 characters and 51,531 bytes**: it is a large paste of terminal output, cut at exactly the composer's limit, and 331 of its characters are not ASCII (accented letters, two bytes each).
- **The limit that refused it** is the Core's `MAX_CONTENT_BYTES = 51_200` per message (`ts/src/conversation/append.ts` of the embedded Core, 0.45 line), counted in **UTF-8 bytes**. The app's limit is `COMPOSER_DRAFT_MAX_CHARS = 51_200` (`src/domain/composerDrafts.ts`, mirrored in `src-tauri/src/main.rs`), applied as `text.slice(0, COMPOSER_DRAFT_MAX_CHARS)` in `App.tsx` and as the composer's `maxLength`: **characters**. The two numbers match and the units differ, so any message near the limit that has one accented letter per hundred characters is accepted by the window and refused by Mirror. The excess here was 331 bytes, the exact count of non-ASCII characters.
- **Retry cannot work.** `src/domain/mirrorAppendRejection.ts` (CR093) already classes `mirror_append_limit_exceeded` as a terminal contract rejection, so the app knows repetition cannot change it. But the panel still offers Retry first, and that module has no sentence for this reason (its explanations cover only mismatch, binding, not found, timeout and idempotency), so the person is shown the code and not the cause.
- **What the panel printed is a different code**: `synchronization_convergence_partial:turn-agent-run-...:mirror_append_pi_backed_journal_authority_missing`, followed by "1 exact Mirror settlement operation also needs attention". That reason, and the second operation it counts, were **not investigated**. They may be a consequence of the refusal or a second defect.

A first reading of this evidence, made the same day, blamed the context the app delivers at the start of a turn for filling the message. The queued item shows otherwise: the message begins with the paste and is cut at the composer's limit. That reading is withdrawn.

## Decisions Of The Navigator (2026-12-31)

- **The Conversation that already failed:** its turn is left out of Mirror's copy, and the app marks that it was. The local Conversation keeps the turn whole. This is the first of the three ways the capture offered (leave it out, store a shortened message, split it); the other two are not taken.
- **From now on:** the composer counts its limit in UTF-8 bytes, so what the window accepts is what Mirror accepts.

## What The Build Still Has To Settle

These follow from the decisions and are the builder's to propose, with the Navigator's word on any that changes what a person sees.

- **The measure.** The composer, the draft, the queue and the paste path all measure bytes, and the Rust constant follows. A paste is cut on a character boundary, never inside a character. What the composer says when a message is cut is to be written, in English and Portuguese.
- **The mark.** A durable record in the app's own state that this turn's Mirror copy was deliberately left out, so the app does not queue it again and a reader of the records can tell a deliberate omission from a failure. The home already keeps `mirror-append-recovery-skips.jsonl`; whether it is the right place was not read.
- **The sentence.** `mirror_append_limit_exceeded` gets its explanation in `src/domain/mirrorAppendRejection.ts`, with a test that every terminal reason has one, so no code reaches the person bare.
- **The panel.** Once the turn is marked, whether **Repair Mirror synchronization** leaves the Conversation, and whether Retry still leads for a terminal rejection, are open. The capture reads that the panel should not offer Retry first for a rejection the app already knows repetition cannot change.
- **The second operation.** "1 exact Mirror settlement operation also needs attention" and the reason `mirror_append_pi_backed_journal_authority_missing` were not investigated. Whether they are read here or in a CR of their own is open.

## Tests

Test first. The failed turn is marked and not queued again, and its local text is untouched. A message of exactly 51,200 bytes is accepted and one of 51,201 is not, in ASCII and with two-byte and four-byte characters; the composer's `maxLength` no longer decides the limit; a paste is cut on a character boundary, never inside one; every entry of `TERMINAL_CONTRACT_REASONS` has an explanation; the panel does not lead with Retry for a terminal rejection. The Rust constant and the domain constant are checked to agree.

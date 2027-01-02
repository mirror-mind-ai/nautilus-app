[< RS035](index.md)

# CR446: A Message at the Composer's Limit Is Too Big for Mirror, and Retry Cannot Mend It

**Status:** captured 2026-12-31, decided by the Navigator the same day. Not started; the Navigator will say when to build it
**Difficulty (estimated):** medium: counting the limit in the unit Mirror counts is cheap and touches the composer, the draft, the queue and the paste path; marking a turn as deliberately left out of Mirror's copy is new state
**Kind:** defect (the Navigator, 2027-01-02): something that does not work as it should or says nothing when it fails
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

## Read In The Code (2026-12-31)

Read against `main` on the day of the capture, before any change. The Mesa notes of the mirror-guide were checked point by point; where they were incomplete, this section says so.

- **The debt has two sources, not one.** `deriveDurableSynchronizationDebt` (`src/domain/durableSynchronizationStatus.ts`) counts any outbox item, and also a journal record in `completed` with phase `projected` or `outbox_enqueued`. Removing the turn from the outbox alone leaves the panel standing when the turn is also in the journal at one of those phases. The test covers both sources.
- **The convergence and the panel read the queue differently, and both must agree.** `src/app/turnFinalizationCoordinator.ts` (around line 724) raises `mirror_append_pi_backed_journal_authority_missing` when a 1.1.0 outbox item finds no journal record matching five fields (turn, journey, thread, generation, conversation). The panel reads the outbox and the journal in `App.tsx` (around line 1919). Whatever the mark does must leave both readers with the same answer.
- **The limit is counted in more places than the first reading listed.** Characters: the window's constant (`src/domain/composerDrafts.ts:1`, mirrored in `src-tauri/src/main.rs:167`), the three cuts in `App.tsx` (around lines 4827, 5177 and 8272), the composer's `maxLength` (around line 10782), the draft and queue checks in `composerDrafts.ts` (lines 70 and 102), `compactionQueue.ts:46`, `main.rs` around lines 2886 and 2928, and the voice transcription limit (`voiceTranscription.ts:194`, `voice_transcription.rs:51`). Bytes: the Core's `MAX_CONTENT_BYTES = 51_200`, counted with `Buffer.byteLength` in `ts/src/conversation/append.ts` (lines 25 and 298) of the embedded Core. The Core is read only; it belongs to the Journey `mirror-core`.
- **The manual names no limit.** Searching the pages for the message limit found only field limits (Name, Description, Routing keywords). The **Manual** line above therefore has nothing to change yet: either a page is created for the limit, or the line says `none` with its reason.
- **The second operation is not investigated.** The reason `mirror_append_pi_backed_journal_authority_missing` has no test and no explanation in `mirrorAppendRejection.ts`. Its cause is one of: no journal record for the turn, or a mismatch in one of the five fields. Which one happened here is unknown until the journal is read, in a copy and read only.
- **`mirror-append-recovery-skips.jsonl` is not a place for the mark.** Today it records refusals from recovering older runs (`src-tauri/src/main.rs` around line 7904), keyed by journey, run and reason, and its only reader is the text in `postTerminalRecoveryGate.ts`. No queue or panel reads it. Reusing it would give one file two meanings.

## Decisions For The Navigator, To Settle Before The Build

These are open. The build does not start on them; each has the agent's recommendation beside it.

1. **Where the mark lives.** Options: (a) a field of its own, in the app's state, read by the queue and the panel; (b) a new reason in `mirror-append-recovery-skips.jsonl`, with a reader added. **Recommendation: (a).** The file has one reader today, for a different purpose, and mixing the two would make a deliberate omission look like a recovery refusal.
2. **What the mark does to the queue.** Options: (a) the item leaves `mirror-append-outbox.json`; (b) it stays and both readers skip it. **Recommendation: (a).** One change keeps the panel and the convergence agreeing without teaching both to skip. The local text of the turn is not touched, as decided.
3. **The sentence and Retry.** The explanation for `mirror_append_limit_exceeded`, in English and Portuguese, and whether Retry stops leading for a terminal rejection. **Recommendation:** a sentence that says the message is too large for Mirror and that the app keeps it whole on this machine; Retry is not the first action for a terminal rejection. The wording is the Navigator's.
4. **The second cause.** **Recommendation:** investigate in this CR, with the journal read in a copy, and open a CR of its own only if the cause is not small. Until then the CR says "not investigated" where it is not.
5. **The manual line.** Either a page of the manual names the limit, in the same commit as the change (English first, then Portuguese), or the line reads `none` with its reason. **Recommendation:** a line in the composer page, if one exists when built; otherwise `none`.

## Points From The Mesa Notes That This Section Does Not Take

- The data repair (`plano.md` and `corrigir-fila-espelho.py` in the mirror-guide's table) is a separate act on the home. It is not part of this CR, and the CR does not depend on it.
- The November `mirror_append_journey_mismatch` records in `mirror-append-failures.jsonl` are history, not this defect.

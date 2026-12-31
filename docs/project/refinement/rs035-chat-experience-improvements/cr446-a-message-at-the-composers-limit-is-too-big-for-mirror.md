[< RS035](index.md)

# CR446: A Message at the Composer's Limit Is Too Big for Mirror, and Retry Cannot Mend It

**Status:** captured 2026-12-31. Not started
**Difficulty (estimated):** small to medium: counting the limit in the unit Mirror counts is cheap; deciding what the person is offered for a turn that already failed is the open part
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

## Direction (a proposal, not decided)

1. **Count the composer's limit in bytes.** The composer, the draft, the queue and the paste path measure UTF-8 bytes, so what the window accepts is what Mirror accepts. The Rust constant follows. This closes the cause for every later message; it does not mend the one that already failed.
2. **Say the cause.** Give `mirror_append_limit_exceeded` its sentence in `mirrorAppendRejection.ts`, and a test that every terminal reason has one, so no code reaches the person bare.
3. **Offer what can work for a terminal rejection.** Retry is the first button only for a transient failure. For a terminal one the panel leads with what changes the outcome. The open question is what that is for a turn whose user message is too long: leave the turn out of Mirror's copy and mark it so, shorten the stored message and keep the local one whole, or split it across several appended messages (Mirror takes up to 20). Each keeps a different promise (CR087 projects the visible request exactly), and the choice is the Navigator's.

## Open Questions For The Navigator

- Which of the three ways of treating a turn already refused: leave it out of Mirror's copy, store a shortened message, or split it?
- Should the panel disappear once the person has chosen, with the turn kept in the local Conversation as it is?
- Is the second operation ("1 exact Mirror settlement operation also needs attention") to be read in this CR or in its own?

## Tests

Test first. A message of exactly 51,200 bytes is accepted and one of 51,201 is not, in ASCII and with two-byte and four-byte characters; the composer's `maxLength` no longer decides the limit; a paste is cut on a character boundary, never inside one; every entry of `TERMINAL_CONTRACT_REASONS` has an explanation; the panel does not lead with Retry for a terminal rejection. The Rust constant and the domain constant are checked to agree.

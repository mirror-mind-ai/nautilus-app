[< RS016](index.md)

# CR307: Open a Journey Whose Pi Session Outgrew the Inspection Bound

**Status:** done 2026-11-30, in alpha.30 (tag `v0.4.0-alpha.30`, `511a981c`), validated by the Navigator in production
**Driver:** Navigator
**Requested:** on 2026-11-29, in this Journey, after the diagnosis below: "Sim, registre a CR. Vamos corrigir
para ler em duas passadas. Você pode decidir sobre a home descartável."

## Friction

In production (alpha.29), clicking the Journey Nautilus App shows:

> This Journey conversation could not be loaded. Nautilus could not read the dedicated runtime state for
> Nautilus App. […] Availability reason: runtime_read_failed (Dedicated Pi session JSONL exceeds its
> inspection bound.)

Measured on the production files, read only:

- **The file crossed the bound this morning.** The active generation's Pi session (g4, opened 2026-09-20)
  is 268,933,805 bytes; `inspect_dedicated_pi_transcript` refuses any file over 256 MiB (268,435,456
  bytes). Its last write was at 11:12 on 2026-11-29.
- **Nothing is broken.** 37,129 lines, all valid JSON, and 157 compactions. Tool results take 159.7 MB,
  assistant messages 80.6 MB, compaction entries 20.8 MB.
- **The surface needs 1.16 MB of it.** The current segment, from the last compaction's `firstKeptEntryId`
  to the end, starts at byte 267,773,936.
- **Why the bound is on the file.** The inspection reads the whole file into one string and builds a full
  entry for every line, with its native content cloned, before CR114's cut takes the window. So its memory
  grows with the whole history, and the bound guards that cost, even though only the current segment
  crosses to the renderer.
- **No way around it from the app.** The unavailable surface offers no action, so the Journey can be neither
  opened nor restarted.
- **The next one is close.** The Journey `alissonvale-com` is at 257.6 MB. This one grew from 145 MB on
  2026-11-01, about 4.4 MB a day.

## Planned

Read the session in two passes:

1. **A light pass**, streamed line by line, keeps for every entry what the structural facts read: id,
   parent, type, role, stop reason, error, timestamp, the compaction's fields, the persona marks, and the
   visible text of user and assistant entries (the turns and the envelope count read it). It also keeps
   the entry's byte offset. It keeps no native content and no tool result text. The ancestry, the cut and
   every structural fact come from this pass. Measured on this file, the text kept is 1.3 MB of user text,
   4.0 MB of assistant text and 8.2 MB of compaction summaries.
2. **A full pass** that seeks to the offset of the window's first entry and reads up to the end the first
   pass measured. It rebuilds exactly the window's entries in full.

**The bound moves from the file to what is loaded in full:** 256 MiB from the window's first entry to the
end the first pass measured. The file keeps the guards that are not about size: a symlink or something
that is not a file is refused, and so are the entry bound, duplicate ids, cycles and a missing parent. The
complete scope loads the whole branch, so it keeps the bound, now named for what it bounds. That scope is
used for the earlier chapters on request, the compaction refusal check and the post-terminal recovery.

**The same results by construction.** `inspect_pi_transcript_with_scope(content, scope)`, which every
existing inspection test calls, becomes the same two-pass reading over the content in memory. So the
existing tests pin the new reading. Test first, and new:

- the two-pass reading equals the one-pass projection for both scopes, over sessions with chapters, a fork,
  a branch ending in a compaction, personas and tool results;
- a session file larger than the bound opens at its current segment, and its complete scope is refused by
  name;
- a window entry that the full pass does not find (the file changed between the passes) is refused rather
  than returned without its content.

Then, measured against a copy of the production file: the current segment equals the old one-pass reading
of the same content, and the time and peak memory of both.

**Out of scope, noted.** The other readers of the whole session read it without this bound and still work
at this size: the user entries for steering repair, the complete transcript, the outbox check (CR157) and
the segment manifest. The leaf inspection (CR160) refuses a symlink with "exceeds its inspection bound",
which is not what happened.

**Correction, 2026-11-30 (CR309).** The sentence above was written without checking the segment manifest, and
it was wrong: that reader refuses a session file over 256 MiB. It stopped the manual compaction of Nautilus
App's conversation the day after alpha.30 shipped.

## What Changed

Rust only, in `src-tauri/src/main.rs`; the renderer is untouched.

- `inspect_dedicated_pi_transcript` calls `inspect_pi_transcript_at`, which refuses a symlink or something
  that is not a file as unavailable and no longer looks at the file's size.
- `inspect_pi_transcript_from_reader` is the two-pass reading. The first pass streams the lines
  (`read_pi_session_value`, split as `str::lines` splits them) into `light_pi_branch_entry`, with each
  entry's byte offset, and keeps the entry bound and the duplicate refusal. The ancestry
  (`active_pi_branch_indices`) and the cut (`pi_transcript_cut`) come from it. The second pass seeks to the
  window's first entry, reads only up to the end the first pass measured (an entry appended since belongs
  to no branch it saw), and replaces the window's entries with full ones (`pi_branch_entry`). A window
  entry it does not find, or finds with another parent, is refused with "Dedicated Pi session changed
  while it was read."
- `PI_TRANSCRIPT_WINDOW_BOUND` (256 MiB) bounds the range the second pass reads. Past it: "Dedicated Pi
  session window exceeds its loading bound."
- `inspect_pi_transcript_with_scope(content, scope)` is the same reading over the content in memory, so
  every existing inspection test runs through it. `inspect_pi_branch` is the old projection's tail,
  unchanged, taking the branch. `project_active_pi_branch`, which the other readers use, builds its
  entries through the same `pi_branch_entry` and `active_pi_branch_indices`.

Tests, in `main.rs`, written first:

- `cr307_the_two_pass_reading_returns_what_the_one_pass_projection_returns`: five sessions (one chapter,
  four chapters, a branch ending in a compaction, and tool-calling chapters with an abandoned retry and a
  persona), both scopes, equal to `inspect_pi_branch(project_active_pi_branch(..))`. It passed before the
  change too, since both readings were the same code then; it is what guards the change.
- `cr307_a_session_larger_than_the_bound_opens_at_its_current_segment`: a file over a 128 KiB bound opens
  at its current segment, equal to the in-memory reading, and its complete scope is refused by name.
  Seen failing first: the file bound refused it whole.
- `cr307_a_window_entry_the_full_pass_cannot_find_is_refused_not_returned_empty`: a reader that changes
  its content at the seek. Seen failing first: the one-pass reading never sought and returned it.
- `cr307_measure_a_real_session` (ignored): reads the copy of a real session named by
  `CR307_SESSION_FILE`, asserts the two readings are equal and prints their times.

Gates, in a clean environment: `cargo test` 627 passed, 13 ignored, 0 failed (624 before, the three new
ones added). `npm test` 403 files and 3,385 tests passed, 4 skipped. In the first run,
`cv010Phase5Rollback.test.mjs` failed four tests because the clean `PATH` had no `/usr/sbin` and the test
asks `lsof`; with `/usr/sbin` on the `PATH` it passed 9 of 9.

## Measured

On a copy of the production session (268,933,805 bytes) in a temporary folder, in a debug build:

| Reading | Time | Peak memory |
| --- | --- | --- |
| One pass (what alpha.29 does, without its bound) | 5.7 s | 1,002 MB |
| Two passes | 4.4 s | 86 MB |

The current segment the two return is equal (`assert_eq` on the whole inspection): 37,128 entries on the
branch, 211 in the window, 1,343 turns, 157 compactions.

## Noted While Building

- **Earlier chapters on a session over the bound.** The complete scope still holds the whole branch, so
  on this Journey "Load 157 earlier chapters" is refused. The surface then says "Earlier history could not
  be verified. The current chapter remains available.", which does not say why. Not changed here.
- **Two other readings use the complete scope.** The compaction refusal check (CR104) reads only
  `leafIsCompaction` and catches a failure; the post-terminal recovery reads the turn's entries. On a
  session over the bound both are refused, as they were before this change. Not changed here.

## Validation Route

The Navigator left the throwaway home to the assistant. The setup does not touch production, and no
conversation was copied from a stable home: the large session is synthetic.

- **Home:** `~/Mirror Homes/cr307-sessao-grande`, made by `scripts/dev_ts_home.mjs` (core 0.44.2), with one
  Journey, `cr307-sessao-grande` ("CR307 Sessão Grande"), whose folder is
  `~/Mirror Homes/cr307-pasta-da-journey`.
- **Binding:** the dev app's `runtime-home.v2.json` names that home. The binding it replaced (to
  `ensaio-5c-2`) is kept beside it as `runtime-home.v2.json.before-cr307`; moving it back restores it.
- **The large session:** `/tmp/cr307-tools/grow_session.py`, outside the repository, inserts before the
  session's own entries about 94 synthetic chapters, each with a 3 MB tool result and closed by a
  compaction, the last one keeping a small tail. It refuses while the dev app runs, keeps the original as
  `<file>.before-cr307`, and was tried on a scratch session: 279 MiB, 4 entries in the window, 94 turns,
  equal readings.

Steps:

1. `npm run tauri:dev`. Open **CR307 Sessão Grande** and **Start this Journey**. Quit the dev app.
2. The assistant grows the session past 256 MiB.
3. `npm run tauri:dev` again and open the Journey. It opens; the transcript shows the last synthetic
   chapter ("Pergunta sintética do capítulo …" and its answer), and the earlier-history control counts
   the earlier chapters.
4. Send one short turn. It is sent and settles.
5. Optional, the known limit: Load the earlier chapters. It is refused, and the current chapter stays.

If step 3 shows "This Journey conversation could not be loaded", this CR reopens. In production, the
falsifier is the same click on Nautilus App after the release that carries this CR.

## Validation in Production

On 2026-11-29 the Navigator chose to validate in production instead of the throwaway home, because only
the production Journey has the condition, and asked for alpha.30 to carry it. The disposable home and its
`/tmp/cr307-tools` were not used. After the update:

1. Open Nautilus App. It opens on the current conversation, with its last chapter.
2. Open `alissonvale-com` (257.6 MB) and one small Journey. Both open as before.
3. Send one short turn in Nautilus App. It is sent and settles.
4. Optional, the known limit: "Load earlier chapters" is refused on Nautilus App.

If step 1 shows "This Journey conversation could not be loaded", this CR reopens.

**Result, 2026-11-30.** After updating to alpha.30 the Navigator reported: "sim, a cr307 deu certo, abriu no
alpha.30." Nautilus App opened, which is the falsifier named above. He did not report steps 2 and 3 (the
other Journeys and the short turn), so they are not claimed here. The CR closes `done` on that report.

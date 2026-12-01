[< RS016](index.md)

# CR309: Refresh the Chapter Index of a Session Past the Byte Bound

**Status:** done 2026-11-30, validated by the Navigator (`a512f45b`, in alpha.31); earlier: built and committed on branch `cr309-segment-manifest-past-the-bound` (`a512f45b`), cut from the tag `v0.4.0-alpha.30`; not released
**Driver:** Navigator
**Requested:** on 2026-11-30, in this Journey, after the report: "Estou recebendo esse erro na compactação da
sessão grande: Pi Segment source exceeds its byte bound." Then: "sim, registre e construa. Sim, apareceu logo
depois de compactar."

## Friction

Compacting the conversation of Nautilus App by hand ends with a failure notice:

> Pi Segment source exceeds its byte bound.

Read from the code and the production files, without writing to them:

- **The compaction itself worked.** The session holds a compaction entry written at 13:37 UTC (10:37 local)
  on 2026-11-30, with 226,839 tokens before it. The Navigator saw the notice right after compacting.
- **What failed is the step after it.** `refresh_conversation_segments` rebuilds the chapter index (the
  Segment manifest) from the Pi session. It reads the whole file into one string and refuses a file over
  256 MiB (`main.rs`, the bound beside "Pi Segment source exceeds its byte bound"). The session is 272.8 MB.
  CR307 made the transcript inspection read the session in two passes, and this reader was left as it was.
- **CR307 said the other whole-session readers "still work at this size". That was not checked and was
  wrong for this one.** Of the readers that take the session whole, this is the only one with a size bound
  on the session file; the others (the complete transcript, the user entries, the delivery check) have none
  and only cost memory.
- **The failure is shown as a failed compaction.** The refresh sits inside the `try` of the manual
  compaction, so the `catch` shows a sticky failure notice and holds the messages waiting in that
  conversation ("The compaction failed, so these were not sent"), although the context was already
  compacted and the surface already reprojected.
- **The index is stale.** The manifest of the active generation was last written on 2026-11-29 at 10:21,
  before the session crossed the bound at 11:12. It lists 158 chapters; the session has 160 or more
  compactions, at least four of them written since (29/11 09:39, 30/11 07:10, 09:22 and 10:37, local).
- **The settlement of a turn that compacted is on the same path.** When Pi compacts on its own at the end
  of a turn, the settlement calls the same refresh and, by its own comment, does not tolerate a failure.
  What that did to the turns of 30/11 was not checked.

## Planned

Native, in `src-tauri/src/main.rs`:

1. **The manifest is built from a light stream.** `project_conversation_segment_manifest` keeps its
   signature for the tests, and becomes a reading over the content in memory; the refresh reads the file
   line by line into the same reading. What the manifest needs of an entry is small: id, parent, type,
   `firstKeptEntryId`, the head of the summary (400 UTF-16 units), the timestamp, and whether it is a cut
   point. The reading keeps only that.
2. **The same results by construction.** The branch is derived as before (the last entry with an id, then
   its parents, stopping at a repeat or a gap), the checks and their messages stay (invalid line, missing
   or duplicate ids, the 255-checkpoint bound, the structural checks). The entry bound is now applied to
   the entries read, since the byte bound is gone.
3. **The byte bound on the refresh is removed**, and nothing replaces it but the entry bound.

Renderer, in `App.tsx`:

4. **A failure after the compaction is not the compaction's failure.** The notice says the chapter closed
   and that the index was not updated, with the reason, as a success; the waiting messages are not held.

Tests first, and seen failing:

- the light reading equals the old one on sessions with chapters, a fork, a branch ending in a compaction,
  a cycle, a missing parent, duplicate ids, an invalid line and a header only, errors included (the old
  reading is kept in the tests as the oracle);
- the refresh over a file reads no whole string and has no byte bound;
- the notice after a compaction whose index could not be refreshed;
- measured on a copy of the production session: the manifest is equal to the one from the old reading of
  the same content, and the time and peak memory of both.

## What Changed

On the branch, in its own worktree (`~/.cache/nautilus-cr309`), commit `a512f45b`:

- **`main.rs`.** `SegmentSourceEntry` keeps seven fields of an entry. `read_segment_source_entries` reads a
  session line by line, with the same refusals as before (a line that is not JSON, the entry bound) and the
  header left out. `active_segment_source_branch` finds the branch as `active_pi_session_entries` did.
  `project_conversation_segment_manifest_from_reader` is the projection; `project_conversation_segment_manifest`
  keeps its signature and reads the content in memory through it, so the tests that call it pin the new
  reading. `refresh_conversation_segments` opens the file and streams it; its byte bound is gone.
- **`App.tsx`, `compactionChapters.ts`.** After `compactJourneySession` returns, the refresh and publication of the
  index have a `try` of their own. A failure is named in the notice, which stays a success:
  `Chapter closed: <title> (The chapter index was not updated: <reason>)`. The waiting messages are not held.

Tests, written first (the Rust ones did not compile until the reading existed; the pin on the refresh and the
three renderer cases failed):

- `cr309_the_light_reading_returns_what_the_whole_reading_returned`: 18 sessions (empty, header only, chapters
  with a long multi-byte summary, CRLF, a fork, a branch ending in a compaction, a missing parent, a cycle, a
  repeated id, entries with no id, custom entries, a line that is not JSON, a blank line, a compaction with no
  tail, with a tool result as tail, with a tail after its parent, and 256 checkpoints), with and without turns,
  and read in 7-byte pieces; the old reading is the oracle and the results, errors included, are equal.
- `cr309_a_session_past_the_old_byte_bound_yields_its_chapter_index`: a stream of over 300 MiB, produced line by
  line, gives its four chapters and its entry count.
- `cr309_the_refresh_reads_the_session_as_a_stream_with_no_byte_bound` and
  `cr309_the_entry_bound_stops_a_stream_before_it_is_all_in_memory`.
- `cr309CompactionIndexFailure.test.ts`: the wording, the `try` of its own, and no held queue.
- `cr309_measure_a_real_session` (ignored): reads a copy named by `CR309_SESSION_FILE`.

Gates, in a clean environment, on the branch: `cargo test` 609 passed, 14 ignored, 0 failed (605 on the tag).
`npm test` 401 files and 3,375 tests passed, 4 skipped. A first run, before the pinned Mirror host runtime was
materialized in the new worktree, failed four files that need it; with it, all passed.

## Measured

On a copy of the production session (273,091,833 bytes, cut at its last whole line), in a debug build:

| Reading | Time | Peak memory |
| --- | --- | --- |
| Whole (what alpha.30 does, without its bound) | 9.2 s | over 1 GB |
| Light | 4.3 s | about 109 MB |

The two manifests are equal (`assert_eq` on the whole value): 161 segments and 37,730 entries. The copy was
deleted.

## Validation Route

Only the production session has the condition, as for CR307, so it is validated after the release that
carries it (alpha.31, on the Navigator's word):

1. Compact the conversation of Nautilus App by hand. The notice reads "Chapter closed: ...", with no
   mention of the index, and the messages waiting in the conversation, if any, are not held.
2. Open the chapter list: it counts the compactions the session has, 161 and more, and not 158.
3. A turn in which Pi compacts by itself settles without an error.

If step 1 shows "Pi Segment source exceeds its byte bound", or an index failure in the notice, this CR reopens.

## Out of Scope

- The other whole-session readers (the complete transcript behind "Load earlier chapters", the user entries
  for steering repair, the delivery check). They have no byte bound; each reads the file whole.
- The stale manifest is not edited by hand: the next refresh derives it from Pi, and opening the Journey
  asks for one when the chapter count differs.
- No change to the 255-checkpoint bound. The session has 160 compactions; four were written in the last
  two days, some by Pi itself, so the bound is a matter of weeks away at that rate and would be its own CR.
- **The 255-checkpoint bound.** The session has 160 compactions and the index refuses 256. Four were written
  in two days, some by Pi itself.
- **A stale index repairs itself.** `needsChapterEvidenceRefresh` compares the chapter count with the closed
  segments and asks for a refresh when they differ, so the first open of the Journey after the release should
  rebuild it. That path was not run.

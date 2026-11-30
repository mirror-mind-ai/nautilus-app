[< RS016](index.md)

# CR309: Refresh the Chapter Index of a Session Past the Byte Bound

**Status:** in_progress 2026-11-30, being built on branch `cr309-segment-manifest-past-the-bound`, cut from the tag `v0.4.0-alpha.30`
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

## Out of Scope

- The other whole-session readers (the complete transcript behind "Load earlier chapters", the user entries
  for steering repair, the delivery check). They have no byte bound; each reads the file whole.
- The stale manifest is not edited by hand: the next refresh derives it from Pi, and opening the Journey
  asks for one when the chapter count differs.
- No change to the 255-checkpoint bound. The session has 160 compactions; four were written in the last
  two days, some by Pi itself, so the bound is a matter of weeks away at that rate and would be its own CR.

[< RS016](index.md)

# CR311: Show the Notice of a Manual Compaction in the Journey's Own Conversation

**Status:** done 2026-11-30, validated by the Navigator (`bbc1a09a`, in alpha.32); earlier: built on branch `cr311-compaction-notice-without-a-loaded-catalog` (`4528018e`), cut from the tag `v0.4.0-alpha.31`; published in alpha.32 on macOS and Windows (2026-11-30, as `bbc1a09a`), awaiting the Navigator's validation in use
**Driver:** Navigator
**Requested:** on 2026-11-30, from the dev app, as a defect: the manual compaction shows no notice on screen. The Navigator
suspected a regression of CR308 or CR309, and asked for it to be checked before it was assumed.

## Friction

Seen in the dev app, home `~/Mirror Homes/cv017-ds002`, the conversation of the Journey `reading-list`:

1. **A conversation of about 21 thousand tokens.** Pi refused ("Nothing to compact (session too small)", confirmed by
   running Pi's own `prepareCompaction` on a copy of the session). The app should have shown a failure notice with the
   reason, and showed nothing.
2. **After attaching a file of 110 thousand characters.** The compaction ran: the Pi session has a compaction entry at
   18:23:47 UTC (`tokensBefore` 36220) and the chapter index was rewritten in the same second. The screen showed neither
   "compacting" nor "done".
3. In both, the Navigator saw it "start and stop a few seconds later", with no element in the chat and no error.

## Cause

**Not CR309, and not CR303. It is CR308**, read from the code and reproduced with the functions the App calls.

- `compactSelectedConversationNow` claims the compaction and writes its notices under the workspace of the loaded
  conversation: `workspaceOfAuthority` of `{ journeyId, threadId: journeyThreadState.thread.threadId }`.
- What the screen shows (the notice, the hold on the composer, the queue's label, CR104's "already compacted" hint) asked
  about `selectedWorkspace`, the Journey plus `selectedThreadId`. For a Desktop conversation that is its entry's
  thread. For the Journey's **own** conversation it is `selectedJourneyCatalog.rootThreadId`.
- **The catalog is read only when a Journey's conversations are expanded:** at startup for those that were left
  expanded, on the toggle, or when a remembered selection is restored. A Journey nobody expanded has no catalog, so no
  root thread: `selectedWorkspace` has `threadId: null`. `conversationIsCompacting` and `compactionNoticeOf` answer
  "no" for a workspace with no thread, on purpose (CR308), so the notice was written and never read.
- Before CR308 the single slot was the Journey's id and did not depend on the catalog, which is why this is new.
  CR309 (the index failure in the notice) only changes what the notice says. CR303 switches the sidebar to Activity and
  hides nothing in the conversation. The guard at the start of the click did not return early: the compaction ran.
- **It is in alpha.30 and alpha.31**, which carry CR308 as it was. The test below was seen failing on a tree cut from the
  tag `v0.4.0-alpha.31`.
- Consequences beyond the notice, from the same line: the composer was not held while the Journey's own conversation
  compacted (the native side still refuses a turn there, with its own message), and CR104's note that the branch already
  ends in a compaction never matched.
- The Journey's status in the sidebar and in the header was not affected: it asks about the Journey.

The failure notice of attempt 1 would have said the compaction failed, with Pi's reason, because "session too small"
is not classified as "nothing to do" (that needs the leaf to be a compaction). That was not changed.

## What Changed

`loadedConversationWorkspace` (`src/domain/conversationCompactions.ts`) is the workspace of the thread the App has loaded,
and none while none is loaded or when the loaded thread belongs to another Journey. The App's `compactionWorkspace` is
that, and it is what `compactionInFlight`, `selectedCompactionNotice` and the two uses of `compactedLeaf` ask about, so the
screen asks about the conversation the compaction claims and writes under.

Tests, written first and seen failing (on the tree of the tag alpha.31), in `src/tests/cr311CompactionWorkspace.test.ts`:

- the mechanism, with the real functions: an idle catalog has no root thread, and a workspace built from it sees neither
  the compaction in flight nor its notice;
- the loaded conversation's workspace equals the claimed one and sees both;
- no loaded conversation, or one of another Journey, is no conversation;
- the App's three questions and the two uses of CR104's leaf use it, and none uses `selectedWorkspace`.

The three pins of CR308 and the manual compaction presentation that spelled `selectedWorkspace` now spell
`compactionWorkspace`, with the same intent.

Gates, in a clean environment: `npm test` 406 files and 3,430 tests passed, 5 skipped (3,425 on the tag, five new);
`tsc --noEmit` clean. No Rust changed, so `cargo test` was not run.

## Falsifier

In a Journey that was never expanded in the sidebar (a new one, or after restarting with its conversations collapsed),
with its own conversation open: Compact now shows "Context compaction" running, the composer says "Send when the
compaction ends", and the end shows "Chapter closed" or Pi's refusal. If any of them is missing, this CR reopens.

## Not Done

- `selectedWorkspace` itself still has no thread for the Journey's own conversation until the catalog is read. The runtime
  and the occupancy fall back to the Journey in that case, as CR138 to CR144 arranged, and were not touched.
- The Navigator's dev app runs from the CV-017 branch, which does not contain CR309; this branch does, from the tag. The
  fix is not in that build.

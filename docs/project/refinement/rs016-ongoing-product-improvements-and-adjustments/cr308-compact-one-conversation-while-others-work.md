[< RS016](index.md)

# CR308: Compact One Conversation While Others Work

**Status:** done 2026-11-29 (`15735d2a`), validated by the Navigator in a dev build, with the limit named under Validated
**Driver:** Navigator
**Requested:** on 2026-11-29, in this Journey, after the diagnosis below. The Navigator had met both
refusals in the field: "Eu peguei essa 'Compactar a conversa A é recusado porque a conversa B da mesma
Journey está trabalhando.' Já tinha notado também que quando está compactando uma journey, não consigo
mandar compactar em qualquer outra. Se não houver nenhuma limitação técnica, não vejo porque essa
limitação em termos de UX." Then: "sim, registre e construa."

## Friction

Two refusals, both about grain. Neither is about what a compaction writes.

- **A conversation waits for its siblings.** Compacting conversation A of Nautilus App was refused with
  "This Journey has an active Pi invocation; compact after it settles." while conversation B of the same
  Journey was answering. It went through once B settled (the Navigator, the same day).
  `compact_pi_session` refuses when any registry entry of the Journey is executing; it compares the
  Journey and never the thread. In the other direction, `start_pi_invocation` refuses a turn in any
  conversation of a Journey that has a compaction in flight, because `CompactionState.in_flight` holds
  Journey ids.
- **A Journey waits for other Journeys.** While one Journey compacts, "Compact now" in any other Journey
  does nothing. The native side would accept it: the claim is per Journey and each compaction is its own
  Pi process on its own session file. The refusal is the renderer's: `compactingJourneyId` is one slot,
  and `compactSelectedConversationNow` returns early while it holds any Journey. The compaction's notice
  (`compactionOperation`) is one slot as well, so two compactions at once would overwrite each other's
  progress.

## Why It Was This Way

CR139 (RS024) keyed the process registry by workspace, a Journey plus its conversation, and kept the
turn/compaction exclusion per Journey on purpose: "deliberately coarser than the per-thread session file
a compaction actually rewrites". It named the cost as contention, never a wrong result, and pinned the
coarseness with a guard so that narrowing it would be a visible decision. RS024 left that narrowing out of
scope, saying it "would need its own CR with its own file-safety argument". This is that CR. The single
renderer slot is older (CR080) and predates concurrent work.

## The File-Safety Argument

A manual compaction writes only what belongs to its conversation. Read from the code on 2026-11-29:

| What it writes | Where | Grain |
| --- | --- | --- |
| The session header's `cwd` (CR176) | `journey_workspace::anchor_session_cwd`, temporary file and rename | the conversation's session file |
| The compaction entry | Pi's `compact` over `--session <file>`, with no tools, skills, prompt templates or context files | the conversation's session file |
| The Mirror context signal | `mirror_context::forget(session_file)` | the conversation's session |
| The chapters, after it settles | `refresh_conversation_segments` and `publish_conversation_segment_projections` | Journey, thread and generation |

It does not write the turn journal, the Mirror append outbox or the Journey's catalog. Its Pi process loads
the same global extensions a mediated turn loads, which RS024 already lets three sibling turns do at once.
Each conversation has its own session file. So a compaction of A and a turn of B touch no file in common,
and a compaction of A in one Journey and of C in another touch none either.

What stays exclusive, and why: **a turn and a compaction of the same conversation**, in both directions,
because both write that conversation's session file. **Two compactions of the same conversation**, for the
same reason.

## Planned

Native, in `src-tauri/src/main.rs`:

1. `CompactionState.in_flight` holds conversations, `(journey_id, thread_id)`.
2. `compact_pi_session` refuses only while its own conversation executes, and claims that conversation.
   The messages name the conversation: "This conversation has an active Pi invocation; compact after it
   settles." and "A compaction is already in flight for this conversation."
3. `start_pi_invocation` refuses a turn only while its own conversation compacts: "A compaction is in
   flight for this conversation; send after it completes." A lock that cannot be read still refuses.
4. Deleting a Journey still waits for any of its compactions; changing the bound home still waits for any
   compaction at all.
5. CR139's guard becomes CR308's: it pins the exclusion per conversation in both directions.

Renderer:

1. The one slot becomes the conversations compacting now, keyed as RS024 keys a workspace.
2. The conversation on screen is blocked only by its own compaction: the composer queues (CR259), the menu,
   Chapters and Reset follow it. Deleting a Desktop Conversation stays refused while any conversation of
   the Journey compacts, as the cautious side of an action that is not about one session.
3. The Journey's status (the header, the list row, Activity) reads "working" while any of its
   conversations compacts.
4. The compaction notice belongs to its conversation: each one shows its own, a turn clears only its own
   conversation's success, and a short-lived notice expires on its own.
5. A failed compaction holds only its conversation's waiting queue.
6. CR104's leaf state carries the conversation, so a sibling is not told it has nothing to compact.

Tests first, and seen failing: the native exclusion per conversation in both directions (registry scan,
claim, turn admission, a poisoned lock), the Journey-level readings that stay coarse, and in the renderer
the occupancy, the notices, the Activity rows and the wiring.

## What Changed

Native, in `src-tauri/src/main.rs`:

- `CompactionState.in_flight` holds `(journey_id, thread_id)`.
- `conversation_is_executing` is the scan a compaction waits on: an active run of the same Journey and
  thread. `claim_conversation_compaction` and `release_conversation_compaction` take and give back the
  claim; `compact_pi_session` still takes it under the registry lock and releases it on the thread that
  ran the process.
- `compaction_blocks_turn` is what turn admission asks after reserving: this conversation's claim, and a
  poisoned lock still refuses every turn.
- `journey_is_compacting` is the coarse reading `journey_deletion_busy` uses. `desktop_is_busy_with`
  still counts any compaction.

Renderer:

- `src/domain/conversationCompactions.ts`: the conversations compacting now, as RS024 workspaces, with
  `startConversationCompaction`, `finishConversationCompaction`, `conversationIsCompacting`,
  `journeyIsCompacting` and `compactingJourneyIds`.
- `App.tsx`: `compactingJourneyId` became `compactingConversations`. `compactionInFlight` now means the
  conversation on screen compacts, and it is what the composer, the queue, the menu, Chapters, Reset and
  `compactSelectedConversationNow` read. `selectedJourneyCompacting` is what the header status and the
  conversation deletion read; the list rows read `journeyIsCompacting` per Journey and Activity reads
  `compactingJourneyIds`.
- `compactionOperation` became `compactionNotices`, keyed by conversation, with `putCompactionNotice`,
  `compactionNoticeOf`, `dropCompactionNotice` and `clearCompactionNoticesOnNewTurn` in
  `compactionNoticeLifecycle.ts`. Each short-lived notice has its own timer.
- `holdJourneyQueues` became `holdWaitingQueue`, which holds one conversation's waiting queue.
- `compactedLeaf` carries the thread, and a turn clears it only in its own conversation.

Tests, written first and seen failing (the Rust ones did not compile, the renderer ones failed seven
cases and the new file did not load):

- Rust: `cr308_a_compaction_waits_only_for_its_own_conversation`,
  `cr308_conversations_compact_at_once_and_each_compacts_once`,
  `cr308_a_turn_waits_only_for_its_own_conversation_s_compaction` (with a poisoned lock),
  `cr308_a_journey_is_compacting_while_any_of_its_conversations_is`. CR139's guard is now
  `compaction_and_turn_exclude_each_other_per_conversation`, which also pins the deletion reading.
- Renderer: `src/tests/cr308ConversationCompactions.test.ts` (the occupancy, the notices, the queue and
  the wiring), and a case in `journeyActivityView.test.tsx` with two Journeys compacting at once. The
  tests that pinned the single slot or the Journey-wide queue (CR259, CR104, CR150, CR303, CR301, the
  manual compaction presentation and the verbatim refusal in `piProcessStream.test.ts`) now pin the new
  names and the same intent.

Gates, in a clean environment: `cargo test` 631 passed, 13 ignored, 0 failed (627 before, four new).
`npm test` 404 files and 3,400 tests passed, 4 skipped. A first `npm test`, run while `cargo test` was
running, timed out three tests at 5 s in `cv010DevTsHome.test.mjs` and `cr173AnthropicInstall.test.mjs`;
alone those two files passed 14 of 14 at about 0.6 s a test, and the full run then passed.
`npm run roadmap:check`: READY.

## Noted While Building

- **A full Journey share still disables Compact now.** With three turns of the Journey running,
  `conversationAvailability.canSend` is false in a fourth conversation, so its Compact now stays
  unavailable, although the native side would accept the compaction. Not changed here.
- **Two quick clicks on Compact now in one conversation** can both start before the screen redraws; the
  native side refuses the second, which then shows a failed notice and releases the screen's claim early.
  This was so with the single slot too, and the menu closes on the first click. Not changed here.
- **A Journey's Activity row** with a compaction in one conversation and a turn in another says
  "Compacting the conversation", without naming which conversation compacts. Not changed here.

## Validation Route

In the dev app, on the throwaway home of CR307 (`~/Mirror Homes/cr307-sessao-grande`), which this CR
can share: no conversation is copied from a stable home. The cross-Journey case needs a second Journey
there; the assistant adds it with the dev app closed, as for CR307's large session. Compactions call the
model, so each needs a conversation with a few turns.

1. **Siblings.** In one Journey, write two short turns in its conversation (A). Open a New conversation
   (B) and send a turn that takes a while to answer. While B answers, open A and Compact now. It starts,
   and B goes on answering. Neither shows "This Journey has an active Pi invocation".
2. **The other direction.** While A compacts, open B and send a turn. It is sent. In A, the composer
   still says "Send when the compaction ends".
3. **Two Journeys.** Start a compaction in one Journey and, while it runs, Compact now in the other. Both
   run, each conversation shows its own notice, and both rows in the Journey list read working.
4. **What stays exclusive.** While B answers, B's Compact now stays unavailable.

If step 1 or 3 is refused, this CR reopens. In production, the falsifier is the same as the field report:
compact one conversation of Nautilus App while another answers.

## Out of Scope

- The Journey's share of three turns (CR140) does not count compactions, as before.
- `reconcile_pi_backed_mirror_delivery_debt` still waits for any active run of the Journey. It is recovery
  over the Journey's turn journal, not compaction.
- Automatic compaction inside a turn is Pi's own and already happens inside that conversation's turn.

## Validated

The Navigator ran the route in a dev build on 2026-11-29 and closed the CR on that evidence. The sessions
of the throwaway home were too small to compact: Pi refused with "Nothing to compact (session too
small)". That refusal comes from Pi, so the compaction had already passed the native claim and started
its process while a sibling conversation was open, which is the refusal CR308 removes. What the dev run
did not show, because Pi's refusal ends the compaction at once: sending in B while A really compacts,
two Journeys compacting together, and a turn refused in the conversation that compacts. Those three rest
on the automated tests (the four Rust cases, `cr308ConversationCompactions.test.ts` and the Activity case).
The falsifier in production stays the field report: compact one conversation of Nautilus App while
another answers.

On the same day the Navigator updated to alpha.30, which carries this CR (tag `v0.4.0-alpha.30`, source
revision `511a981c`), reported that it worked and asked for the CR to stay closed. What that report covers
was not itemised: it does not say that a compaction ran beside a sibling's turn. The three cases named
above stay on the automated tests.

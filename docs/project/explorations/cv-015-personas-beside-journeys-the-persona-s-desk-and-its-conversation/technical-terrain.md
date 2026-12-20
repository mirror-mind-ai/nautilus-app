# Technical Terrain: Where a Persona Conversation Enters the Conversation Machinery

A code read made on 2026-12-20 at `main` (after alpha.43, RS040 closed) and against the embedded
Core `mirror-mind@0.45.0-next.1`: the tarball `vendor/mirror-host/mirror-mind-0.45.0-next.1.tgz`,
recorded in `mirror-host/pin.json` (commit noted there: `e0cf10c6`). The Core checkout on this
machine stood at `main`, commit `96496287`. It was reading, not execution: nothing was run or
changed, and the database numbers below were measured read-only in the production home that day.
Line numbers are from that read and drift; the function names are the anchors.

The question it answered: can a persona conversation reuse the Journey conversation machinery,
whose sync between Pi, Nautilus and the Mirror was hard to stabilise, with minimal change?

## The Three Bodies, Briefly

A turn lives in three bodies (see
[terminal-aligned-conversation-authority.md](../../../architecture/terminal-aligned-conversation-authority.md)
and [three-body-conversation-reconciliation.md](../../../architecture/three-body-conversation-reconciliation.md)):
the Pi session JSONL (transcript authority), the app's control plane and turn journal, and the
Mirror Conversation in the home's database. A control-plane binding ties Journey, Desktop
Conversation, generation, Pi session and Mirror Conversation, and every turn is validated against it,
fail-closed.

## What Is Already Subject-Agnostic

Every structure that carries the sync treats `journeyId` as an **opaque correlation key**: it is
compared for exact equality and used as a path segment, never looked up in the Mirror.

| Structure | Where | How `journeyId` is used |
|---|---|---|
| `NautilusJourneyThread`, generations, activation receipt | `src/domain/nautilusJourneyThread.ts`, `journeyThreadProvisioning.ts` | equality with the selected key (`journey_mismatch`), part of the receipt |
| `RunAuthority`, `PiProcessEventAuthority` | `src/domain/runAuthority.ts` | equality between correlation and live identity |
| `TurnCorrelation` | `src/agent/agentStream.ts` | a field carried through the turn |
| `TurnJournalAuthority` | `src-tauri/src/turn_journal.rs` | a field of the journal record |
| `MirrorAppendOutboxItem` | `src/domain/mirrorAppendOutbox.ts` | carried to the Core's append, compared on the receipt |
| `RunTarget` (process registry, one turn per key) | `src-tauri/src/pi_process_registry.rs` | the concurrency slot |
| Provisioning leases | `JourneyProvisioningState` in `main.rs` | one lifecycle operation per key |
| Control-plane files | `journey_thread_path` (`journey-threads/<key>.json`), `desktop_conversation_catalog_path` (`conversation-spaces/<key>/catalog.json`), `dedicated_journey_conversation_path_at` (`dedicated-journey-conversations/<key>/`) in `main.rs` | path segment, through `sanitize_journey_id` (`main.rs:11351`; ASCII letters, digits, `-`, `_`) |
| Authority validators | `validate_run_authority*`, `validate_persisted_control_plane_authority_at`, `validate_persisted_turn_authority_at` (`main.rs:11160` onward) | read those files and compare ids, generations and receipts; never ask whether the Journey exists |
| Process events | `emit` in `main.rs`, one `PI_PROCESS_EVENT` channel | each event carries the whole authority; the frontend dispatcher matches every field |

None of these needs a schema change, a version bump or a new validation rule for a persona
conversation. Nothing in the three-body reconciliation changes either.

## The Seams: Where the Key Means a Journey

| Seam | Where | Today | For a persona |
|---|---|---|---|
| Prompt envelope | `createMirrorRuntimePrompt`, `src/agent/piProcessStream.ts:74` (pure function) | `[Nautilus Journey authority]` naming the Journey | a persona authority envelope naming the persona |
| Working folder | `resolved_journey_workspace` (`main.rs:8567`), then `journey_workspace::anchor_session_cwd` in `run_pi_process_unguarded` | the Journey's registered `project_path` or the mirrored default | the persona's desk |
| Mirror context | `mirror_context::prepare_turn` (`src-tauri/src/mirror_context.rs:307`), calling `deliverMirrorContext` with `{sessionId, prompt, journeyId}`; `persona_event_line` and `no_persona_event_line` name the Journey in the surface event | doorman routes a persona per turn; Journey layer loaded | persona held, persona briefing, panorama, no Journey layer |
| Provisioning | `provision_journey_thread`, `create_desktop_conversation`, `provision_mirror_conversation` in `main.rs`; `mirror_host_bridge::ensure_conversation` | `ensureConversation` requires an existing Journey | `ensureConversation` with a persona subject |
| Delivery | the outbox drained into `appendConversationMessages` | the Core rejects `journey_mismatch` when the Conversation's Journey differs | append accepting a persona subject |
| Other conversation calls | `mirror_host_bridge`: `listJourneyConversations`, `inspectConversation`, `renameConversation`, `deleteConversation` | keyed or checked by Journey | persona twins or a subject parameter |
| Interface | `src/app/App.tsx` and the components around the surface | selection, header, Journey views (Field, Canvas, Memory, Briefing), setup gates, view memory | a persona selection opening the persona's place |

The seams were cross-checked against every host call that carries `journeyId`; that check is what
added rename, delete and inspect to the list.

## In the Core (0.45.0-next.1)

- `ensureConversation` (`ts/src/conversation/hostCalls.ts:153`) calls `requireJourney` and refuses
  `unknown_journey`; it writes the Conversation with the Journey and marks it with
  `journey_authority = HOST_JOURNEY_AUTHORITY` (CR216) so a Mirror load leaves it alone.
- `appendConversationMessages` (`ts/src/conversation/append.ts:350`) requires `journeyId` and rejects
  `journey_mismatch`.
- `deliverMirrorContext` (`ts/src/mirror/deliverContext.ts`) already declares
  `journeyId?: string | null`, and its answer already carries `persona` and `personaName`; it has no
  parameter to hold a persona. The doorman (`ts/src/mirror/doorman.ts`) spends one persona-routing
  call per ordinary turn (CR203, `personaRouter.ts`) and remembers which persona prompts a
  conversation has already received by content fingerprint, under the `doorman_personas` key of the
  Conversation's metadata, delivering a persona's section only when it is new or edited; the
  signature rule (`◇ name`) rides in the turn context, hidden in comments (CR211). Holding a persona
  (change C3 of the plan) replaces the routing decision, not this delivery bookkeeping.
- Personas themselves are rows of the `identity` table with `layer = 'persona'` (28 on this
  installation); the persona briefing (C5) would be a new layer beside them, as the Journey briefing
  is the `journey` layer.
- The data model already represents a persona conversation: `conversations.journey` may be empty
  (165 conversations without a Journey in production, one of them with a persona) and
  `conversations.persona` is one per conversation (filled by 520 conversations naming 27 distinct
  personas). `memories` has `journey` (342 of 3,617 empty) and `persona` (1,999 filled) columns, and
  `ts/src/memory/listing.ts` already selects both for every row.

## The Subject Key

A persona conversation enters the machinery with a **subject key** in the same keyspace as Journey
ids, carrying a reserved prefix (for example `persona--estrategista`; the exact token is a DS-001
decision). It satisfies `sanitize_journey_id` and the frontend id pattern, and is safe as a folder
name on Windows.

**Why it is correlation, not disguise.** The criterion is who trusts the word Journey. The set-aside
CV-008.DS-003 created a hidden Journey in the places that trust it: the Mirror's rows, the Journey
tree, the registry, the person's screen. The subject key appears in none of them. In the Mirror the
Conversation has no Journey and holds the persona. The key lives only in the app's correlation
files, as `nautilus-thread-<id>` already does, which also names nothing in the Mirror.

**Fail-closed property.** If a seam forgets to branch, the key reaches the Core as a Journey id and
is refused (`unknown_journey`, `journey_mismatch`). It can never land on a real Journey, provided
the Core refuses the reserved prefix as a Journey slug, so that no Journey can ever be created
inside the personas' keyspace.

**Accepted naming debt.** Fields and folders still read `journeyId` and `journey-threads/`. Renaming
them would touch exactly the stabilised schemas that were hard to earn. The debt is held by **one
subject module on each side** (TypeScript and Rust) that parses a key into Journey or persona and is
the only code that knows the prefix. Seams ask that module; no seam compares strings.

## Patterns the Build Can Mirror

- `src/domain/journeyWorkingAgreement.ts` holds the Journey briefing's fixed sections (Language,
  Working Agreement) and the Journey file layout the setup writes (`project/readme.md`,
  `project/history.md`, `process/agreements.md`, `product/readme.md`, `product/decisions.md`). The
  persona briefing's fixed part and the desk setup of DS-002 translate this pattern.
- CR375's Start and set up: the idempotent setup message, offered again without harm, and an opening
  surface that says its step; a persona's first use follows it.
- CV-008.DS-004's dedicated conversations beside the continuous one: the catalog shape
  (`conversation-spaces/<key>/catalog.json`) a persona subject reuses in DS-005.
- The learning pass runs through a second host (`src-tauri/src/mirror_learning.rs`) into the Core's
  extraction; C9 (choosing each memory's Journey from the panorama) lands there and in the Core's
  memory modules.

## Where the Risk Actually Lives

Not in the three-body sync, which needs no change, but in the frontend orchestration:
`src/app/App.tsx` has 10,345 lines and 428 references to `journeyId`, and 265 files under `src/`
name the field. Selection, surface, send and settlement are wired there. Any consumer that looks a
key up in the Journey registry (Journey views, preferences, activity, deletion, appearance) must
either ask the subject module or never receive a persona key. The safety net: 263 Rust tests in
`main.rs` alone and 437 frontend test files.

## Things to Verify at Build Time

- That `learnFromConversations` (run by the second host, `src-tauri/src/mirror_learning.rs`) and the
  Core's extraction handle a Conversation with no Journey and a held persona as expected.
- That the Conversation title generation and the close tail accept a Conversation without Journey.
- How the held persona behaves across a Pi compaction (the context extension leaves
  `<file>.compacted` and the next turn gets the full context again).
- That no frontend path derives a Journey from the cwd or from sticky context for a persona key.
- The machine policy: every suite and smoke of the app and of the Core runs in a clean environment
  with a throwaway `HOME`, never with the inherited `MIRROR_*` variables (the 2026-11-06 incident is
  the reason the desk-path and home questions keep returning to home separation).

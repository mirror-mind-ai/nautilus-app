# Delivery Plan Proposal: CV-015 Personas Beside Journeys

A proposal for Builder, not the plan. Builder writes the CV-015 plan in the repository's roadmap
structure, reconciles the CV-015 index (which still promises a Field and a Canvas per persona and
lists five candidate stories), and validates it with the Navigator.

## Principles the Order Follows

- **Prove the sync first** (Navigator, 2026-12-20). The first story is the persona conversation end
  to end for one persona, as thin as possible. The alternative opening, the Core contracts first
  behind a flag with the app untouched until they exist, was offered and not chosen: it would prove
  the sync later, and the sync is the named fear.
- **Same schemas, seams only.** No change to the thread, generation, run authority, turn journal or
  outbox schemas. A persona conversation enters through the subject key; code branches only at the
  seams listed in [technical-terrain.md](technical-terrain.md).
- **Journey conversations must not move.** Every story passes only if a Journey conversation behaves
  exactly as before, with the existing suites green.
- **Core first inside each story, behind the app's dev pin**, then the app; each Core change with its
  own authorization.

## The Core Changes, Consolidated

| # | Core change | Why | Story |
|---|---|---|---|
| C1 | `ensureConversation` accepts a persona subject: a Conversation with no Journey, holding the persona, with the host authority mark | provisioning a persona conversation | DS-001 |
| C2 | `appendConversationMessages` accepts a persona subject, matching the Conversation's persona instead of a Journey | delivering turns to the Mirror | DS-001 |
| C3 | `deliverMirrorContext` holds a named persona for the conversation, with no Journey layer | the persona answers every turn | DS-001 |
| C4 | The reserved prefix is refused as a Journey slug (`addJourney`, `updateJourney`, the terminal's journey commands) | the fail-closed property | DS-001 |
| C5 | A persona briefing identity layer, read and written by calls, delivered only at the desk | how the desk works | DS-002 |
| C6 | A desk path per persona, with a home-relative default | homes kept apart; `~/Mirror Personas` on this installation | DS-002 |
| C7 | The persona conversation's context carries the panorama (active Journeys and stage) | the Role knows the territory | DS-003 |
| C8 | The persona recorded per turn (message metadata) | the trace per turn, today only the signature | DS-003 |
| C9 | Extraction chooses each memory's Journey from the panorama; no Journey and the persona as fallback | memories return to their territory | DS-003 |
| C10 | `listJourneyConversations`, `inspectConversation`, `renameConversation`, `deleteConversation` accept a persona subject | specific conversations and their management | DS-005 |

The exploration counted eight Core changes. The table has ten because the line "conversation calls
accept a persona subject" is split by the story that needs each call (C1, C2, C10); the other seven
lines are unchanged. C1 to C4 are the "four" the first slice needs.

## Proposed Delivery Stories

### DS-001 One Persona, End to End

**Outcome.** The Strategist, opened from the Personas tab, holds one continuous conversation. A
turn carries the persona authority envelope, runs with the desk as working folder, receives the
Mirror's context with the persona held and no Journey layer, writes one Pi session and one Mirror
Conversation with no Journey and the persona, and settles through the same journal and outbox.

**Core:** C1, C2, C3, C4.

**App:** the subject module in TypeScript and in Rust; the seams (envelope, working folder, context
call, provisioning, delivery); a persona selection that opens a conversation surface; a bare desk
folder **inside the Mirror home**, created on first open (safe by construction for dev builds bound
to throwaway homes; `~/Mirror Personas` comes with C6).

**Passes when:**

- a persona turn settles in all three bodies (Pi entry pair, journal `settled`, Mirror receipt
  `accepted`), and reopening the app resumes the same conversation;
- a Journey conversation turns exactly as before, with the app's and the Core's suites green;
- a subject key whose seam is deliberately not branched is refused by the Core and leaves no record
  in any Journey (a test, not a hope);
- the Mirror Conversation has `journey` empty, the persona set, and the host authority mark.

**Out of DS-001:** panorama, briefing, desk files, Journal view, specific conversations, carrying
the thread, memory routing.

### DS-002 The Desk

**Outcome.** A persona has a desk born with its setup. The first open of an existing persona offers
Start and set up, with one idempotent setup message, as CR375 does for Journeys. The setup writes
`agreements.md`, `journal.md`, `dossier.md` and `work/`; the agent writes the persona briefing's
written parts and the app owns its fixed parts (the working agreement for desks), as
`src/domain/journeyWorkingAgreement.ts` does for Journeys (CV-017.DS-002). The end-of-turn review keeps the desk's files current. The desk's path is recorded
in the Core, `~/Mirror Personas/<persona>/` on this installation, home-relative by default.

**Core:** C5, C6.

### DS-003 The Role Knows the Territory

**Outcome.** The persona conversation sees the panorama of active Journeys; the persona is recorded
per turn; memories are tagged by the Journey they concern and appear in that Journey's Memory view
with persona and origin. When no Journey fits, the agent proposes one or asks.

**Core:** C7, C8, C9.

### DS-004 The Persona's Views

**Outcome.** The persona's place shows Conversation, Journal, Prompt and Settings. The Journal view
renders `journal.md`; Prompt is the existing persona screen (CR217); Settings holds name, image,
keywords, desk folder and briefing.

**Core:** none expected beyond DS-002's calls.

### DS-005 Specific Conversations and Carrying the Thread

**Outcome.** Specific conversations beside the continuous one, with rename and delete behind the
Core's backup, as for Journeys. Carrying the thread into a Journey opens a seeded conversation there,
with provenance back to the persona conversation, and an entry in the persona's journal. The persona
conversation and its Pi session are not moved.

**Core:** C10, and whatever the seeding needs (the Journey handoff of CV-008.DS-004 may already
serve).

### Left Out of the CV for Now

The routed persona inside a Journey; conversations with several personas; a persona canvas;
`~/Mirror Journeys` inside the home for new users (first-run work, not CV-015).

## Two-Repository Choreography

- The Core checkout on this machine is
  `/Users/alissonvale/.mirror-journeys/vida-tecnica/desenvolvimento-de-produtos/mirror-mind/mirror-core/src`
  (origin `mirror-mind-ai/mirror`). The repository's `AGENTS.md` still names `~/Code/mirror-ts`,
  which does not exist here; the machine-local instructions win.
- Each Core change needs its own authorization by the Navigator. It is built on a non-`stable`
  branch of the Core, test first, with the Core's gates, in a clean environment with a throwaway
  `HOME`.
- The app works in a `cv-015-*` worktree under `~/.cache/`, cut from `origin/main`. It receives the
  Core through a **dev pin**: a tarball packed from the Core branch's commit, recorded in
  `mirror-host/pin.json` the way the official pin is (`scripts/mirror_host_pin.mjs`). Today's
  official pin carries `mirror-mind@0.45.0-next.1` as
  `vendor/mirror-host/mirror-mind-0.45.0-next.1.tgz`.
- The app's work reaches `main` only after the Core is released (a preview such as
  `0.45.0-next.N`) and the official pin replaces the dev pin.
- The dev app binds a throwaway or rehearsal home, never production; one `tauri:dev` at a time.

## Planning Questions for Builder

- Whether DS-001 should be split into a Core story and an app story, or kept as one story with Core
  technical stories inside it.
- The exact reserved prefix, and whether the Core also refuses it for personas' own ids.
- Where the subject module lives in Rust (a new module beside `journey_workspace.rs`, or inside it).
- Which persona to use in DS-001's validation, given that personal personas carry private context.
- Whether the panorama rides the doorman's full and delta rhythm, so a persona turn does not pay the
  whole panorama every time (DS-003).

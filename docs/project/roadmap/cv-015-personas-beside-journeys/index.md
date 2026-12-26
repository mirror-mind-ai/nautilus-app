[< Roadmap](../index.md)

# CV-015 - Personas Beside Journeys

**Status:** ✅ Done. Closed by the Navigator on 2026-12-26 ("CV15 já foi entregue"): DS-001 to DS-007 are done and the capability shipped in `v0.4.0-alpha.45` on 2026-12-24 (macOS on both chips and Linux; Windows follows in a later alpha) with the Core preview `mirror-mind@0.45.0-next.2`. Two reservations stay open as observations, not as work: a memory created from a persona's conversation, and the persona's Memory with entries, are still to be seen in production. What follows records how each story closed, and its "not released" and "not pushed" are true of its own date. DS-001's two parts were validated on 2026-12-21 and its Core changes (C1 to C4) merged into the Core's `main` without a release; DS-002 was planned, approved, built and validated on 2026-12-21 and 2026-12-22, and closed `done` with the app merge `81f4d57c` and the Core merge `9c852ddc` (RS013), neither pushed nor released. DS-003 was planned, approved, built and closed `done` on 2026-12-22 (app merge `fa0a3f19`, Core merge `61d44307`, neither released), with one reservation: a memory created from a persona's conversation is still to be observed in production after the Core's release; C8 left it for lack of a reader (D5, as approved). DS-004 was planned, approved, built and validated on 2026-12-22 on the branch `cv-015-ds-004-the-personas-views`; using it, the Navigator asked for the persona's place to follow a Journey's, and the revision was approved the same day with corrections to D6, D7 and D10, built and validated the same day, and merged into `main` as `dcb1fec7`, closed `done`. It needs nothing of the Core. DS-005 was planned on 2026-12-22 with the persona's Memory taken in as its third story, and its [request to the Core](ds-005-specific-conversations-and-carrying-the-thread/core-request-c10.md) narrows C10 to two calls. Approved the same day, it was built, validated by the Navigator step by step on 2026-12-23 (which fixed six defects on the way) and merged into `main` as `2abe8895`, closed `done`, not pushed or released. The Core's C10 is on its branch `rs015-specific-conversations` (CR242, CR243), not merged or released, and the app's dev pin follows it, which a release refuses. The persona's Memory with entries is still to be seen. DS-006 was proposed on 2026-12-23 at the Navigator's word, after DS-005 was validated: a persona at work is seen in Activity, in the Personas tab and on the collapsed rail; approved on 2026-12-23 with D1 as proposed, built the same day, validated by the Navigator step by step the same day (which fixed five things on the way, and revised D7 to one collapsed rail on every tab) and merged into `main` as `fb14e33c`, closed `done`, not pushed or released. It needs nothing of the Core; one reservation, the collapsed rail once showing no Journey tiles on Activity and Journeys, was not explained and did not recur. DS-007 was proposed on 2026-12-23 at the Navigator's word, its design approved in the conversation: the person chooses which persona answers in a Journey's conversation, fixed by a button under the composer or named with `@` for one message; it asks the Core for C11. Built, validated by the Navigator step by step with two adjustments he asked for (the button an `@`, a persona's `@` a pill with a link) and merged into `main` as `3e165970`, closed `done` on 2026-12-24, not pushed or released; the Core's C11 is on its branch `rs016-named-persona` (`12d18417`), not merged, and the dev pin follows it. DS-001 Part 1 approved and started on 2026-12-21. Captured from the Navigator on 2026-11-07 ("vamos remover essa DS-3 do CV-8 e On 2026-12-24 the Core's own Journey merged RS015 (C10) and RS016 (C11, `12d18417`) into the Core's `main`, incorporated the Vinicius's CR233 and pushed: the Core's `main` holds C1 to C11, with no schema change, and no release has been cut (the last tag is `v0.45.0-next.1`). The app's dev pin is still a branch pin, which a release refuses, until the Core is released and pinned.
criar um novo CV específico para falar com personas e gerenciá-las"). Designed in Explorer Mode on
2026-12-19 and 2026-12-20 and handed off the same day
([exploration handoff](../../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/index.md)).
Selected and turned into this plan on 2026-12-20, at the Navigator's word ("Confirmo a promoção. Vamos
ao Builder construir o roadmap do CV-015 a partir do handoff"). DS-001 comes first, in two parts
(Navigator, 2026-12-20): a skeleton in the app alone, on a fixture Journey in a rehearsal home, then
the swap for the real Core changes. No code has changed, and no Core change is authorized yet.

## Outcome

A persona is a place beside the Journeys. From the Personas tab the person opens it and talks with it
in one continuous conversation held to that persona, which sees the Journeys in motion and works at a
desk of its own, set up on first use, with a briefing in the Core. Its journal, prompt and settings are
in reach from the same place. What the Mirror learns there returns to the Journeys it concerns, and
work that belongs to a project is carried into that project's Journey. A Journey conversation behaves
exactly as before.

The outcome of 2026-11-07 promised a Field and a Canvas per persona, "as a Journey does". It falls: a
persona is not a Journey (RS040, 2026-12-19), and the desk and the four views take that promise's
place.

## Why (Navigator, 2026-11-07)

Some conversations begin with the relationship itself, not with a project: talking with the
Strategist, the Writer, the Treasurer. Today a persona is only a lens the Mirror picks per turn inside
a Journey, and the person cannot choose it, keep it, or find it again. Inside a Journey the agent
knows much about one thing; a persona at its desk knows a little of everything the person carries,
the view from above no single Journey has (exploration, 2026-12-20).

## The Design (settled in the exploration)

The reasons behind each line are in the handoff's
[exploratory story](../../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/exploratory-story.md),
and the conversation that settled them is attached verbatim as
[full-conversation.md](../../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/full-conversation.md).

| Theme | What was settled |
|-------|------------------|
| What a persona is | A Role the Mirror's agent exercises across Journeys. Neither a chamber of a Journey (RS040) nor a Journey, hidden or otherwise (the set-aside CV-008.DS-003) |
| Its place | The sidebar lists personas (CR367's tab). A persona's place has four views: Conversation, Journal, Prompt, Settings |
| Its conversation | Held to the persona for every turn. It sees a panorama of the active Journeys and their stage. When a subject belongs to no Journey, the agent proposes creating one or asks where it belongs |
| Its desk | A folder that is the standing office of the Role, the agent's working folder, with the same tools as in a Journey. No read-only house: limiting tools was refused. Holds `agreements.md`, `journal.md`, `dossier.md`, `work/`. No `decisions.md`, no cases, no canvas until a real case asks |
| Desk against Journey | A Journey is a project with an arc; the desk has none. The criterion is whose work it is: the project's work goes into its Journey, the Role's stays at the desk. With bash, the walls are convention |
| Its briefing | A new identity layer in the Core, beside the prompt. The prompt says who the Role is everywhere; the briefing says how its desk works and is read only at the desk |
| Its journal | The Role's own record, in its voice, dated, naming where each passage happened. It is also the usage history once imagined in Settings |
| Setup | The desk is born with the persona's setup. Existing personas get it on first use, with Start and set up and one idempotent message, as CR375 does for Journeys |
| Where desks live | `~/Mirror Personas/<persona>/` on this installation. For new users, possibly inside the Mirror home. The Core records each desk's path, with a default (proposed) |
| Carrying the thread | Project work opens a new conversation in the Journey, seeded and pointing back to the persona conversation; DS-005's plan adds carrying into a conversation already in the Journey. The Pi session is not moved. The journal records the passage |
| Memory | Each memory is tagged by the Journey it concerns, none otherwise, always with the persona and the conversation of origin (proposed). Today's untagged memory with the persona is the fallback |
| Sessions | The Journey line: a Pi transcript at the desk and a Mirror Conversation with no Journey that holds the persona. They enter the stabilised sync through a reserved-prefix subject key, with no schema change, branching only at the seams |
| Out of scope | The persona routed by the doorman inside a Journey (unchanged), the meeting metaphor, conversations with several personas, a persona canvas |

## What We Know Today

Read in the code and in the production home, not decided. The full read, with file references, is the
handoff's [technical terrain](../../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/technical-terrain.md).

- **The Core owns personas.** They are rows of the `identity` table (`layer = 'persona'`), 28 on this
  installation, several of them personal (health, family, finances). Icon, image and medal are
  Nautilus's (CR218, CR234).
- **The Core switches persona on its own.** The doorman routes the persona per turn by subject (CR203,
  `ts/src/mirror/doorman.ts`, `personaRouter.ts`). `deliverMirrorContext` already accepts
  `journeyId?: string | null` and answers with the persona, but cannot hold one.
- **The Core records one persona per conversation**, not per turn (`conversations.persona`, 520
  conversations naming 27 personas). The per-turn trace is only the hidden `◇ name` signature (CR211).
- **A conversation and a memory may have no Journey** (165 conversations, 342 of 3,617 memories), and
  memories carry a persona (1,999). A persona conversation is representable today.
- **`ensureConversation` requires an existing Journey** and `appendConversationMessages` rejects
  `journey_mismatch`. Both need a persona subject.
- **The sync machinery is subject-agnostic.** Thread, generation, run authority, turn journal, outbox,
  process registry and control-plane files use `journeyId` as an opaque correlation key, never looked
  up in the Mirror. Only the seams mean a Journey: the prompt envelope
  (`createMirrorRuntimePrompt`), the working folder (`resolved_journey_workspace`), the Mirror
  context (`mirror_context::prepare_turn`), provisioning (`provision_mirror_conversation`), delivery,
  the other conversation calls, and the interface.
- **The risk lives in the frontend orchestration**: `src/app/App.tsx`, 10,345 lines and 428
  references to `journeyId`; 265 files under `src/` name the field.

## Already Built (2026-11-08 to 2026-12-10)

The Navigator asked for the person to manage their personas before the conversation was designed
(2026-11-08). The list was born in its final place; what a click does grows.

| CR | What | Core |
|----|------|------|
| [CR217](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr217-open-a-persona-from-its-name-and-edit-it.md) | Open a persona from its name and edit it: the persona screen | existing calls |
| [CR218](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr218-give-a-persona-its-own-image.md), [CR234](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr234-choose-a-bundled-persona-medal.md) | A persona's own image, or a bundled medal | none |
| [CR220](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr220-move-settings-beside-the-version-and-new-journey-into-the-tree.md) | ⚙ beside the version, ＋ New Journey in the tree tools, no footer | none |
| [CR221](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr221-list-the-personas-in-the-sidebar.md) | The personas listed in the sidebar, opening the persona screen | none (`listPersonas` exists) |
| [CR222](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr222-create-a-persona.md) | ＋ creates a persona | `createPersona` (Core CR207, 0.44.0) |
| [CR223](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr223-delete-a-persona-after-showing-what-goes.md) | Delete, after a list of what goes and what stays | `previewPersonaDeletion`, `deletePersona` (Core CR207, 0.44.0) |
| [CR367](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr367-name-the-tree-journeys-and-give-personas-their-own-tab.md) | Personas in their own sidebar tab, filtered by the sidebar's one Search | none |

## The Core Changes

Each needs its own authorization from the Navigator. None is authorized by this plan. Each is built on
a non-`stable` branch of the Core, test first, with the Core's gates, and reaches the app first through
a dev pin and then through a Core release and the official pin.

| # | Core change | Why | Story |
|---|-------------|-----|-------|
| C1 | `ensureConversation` accepts a persona subject: a Conversation with no Journey, holding the persona, with the host authority mark | provisioning a persona conversation | DS-001 |
| C2 | `appendConversationMessages` accepts a persona subject, matching the Conversation's persona instead of a Journey | delivering turns to the Mirror | DS-001 |
| C3 | `deliverMirrorContext` holds a named persona for the conversation, with no Journey layer | the persona answers every turn | DS-001 |
| C4 | The reserved prefix stays refused as a Journey slug on every path, pinned by tests; the pinned Core already refuses `persona--` in `addJourney` and the rename (a double hyphen fails `isKebabSlug`) | the fail-closed property | DS-001 |
| C5 | A persona briefing identity layer, read and written by calls, delivered only at the desk | how the desk works | DS-002 |
| C6 | A desk path per persona, with a home-relative default | homes kept apart; `~/Mirror Personas` here | DS-002 |
| C7 | The persona conversation's context carries the panorama (active Journeys and stage) | the Role knows the territory | DS-003 |
| C8 | The persona recorded per turn, in message metadata | the trace per turn | DS-003 |
| C9 | Extraction chooses each memory's Journey from the panorama; no Journey with the persona as fallback | memories return to their territory | DS-003 |
| C10 | `deleteConversation` deletes a Conversation held to a named persona, and `inspectConversation` answers the held persona; narrowed by DS-005's plan (D4), since the app renames its own conversations and a persona has no Mirror history to list | specific conversations and carrying the thread | DS-005 |
| C11 | `deliverMirrorContext` takes `namedPersona` beside `journeyId`: the named persona answers a Journey's turn with the Journey kept and no routing call; requested in [DS-007's request](ds-007-choose-who-answers/core-request-c11.md) | the person chooses who answers; built on the Core's branch `rs016-named-persona` (`12d18417`, CR244, from `34716907`), not merged | DS-007 |

The exploration counted eight; the line "conversation calls accept a persona subject" is split here by
the story that needs each call (C1, C2, C10).

## Delivery Stories

| Code | Delivery Story | Outcome | Core | Status |
|------|----------------|---------|------|--------|
| [CV-015.DS-001](ds-001-one-persona-end-to-end/index.md) | One Persona, End to End | The Strategist, opened from the Personas tab, holds one continuous conversation that settles in Pi, in the app's journal and in the Mirror like a Journey turn, with the persona held and a bare desk inside the home; Journey conversations do not move, and a missed seam is refused by the Core. Part 1 proves the sync on a fixture Journey in a rehearsal home with no Core change; Part 2 swaps in the real Core changes | Part 1 none; Part 2 C1 to C4 | ✅ Done |
| [CV-015.DS-002](ds-002-the-desk/index.md) | The Desk | A persona's desk is born with its setup: Start and set up on first use with one idempotent message, `agreements.md`, `journal.md`, `dossier.md` and `work/`, a briefing in the Core whose fixed parts the app owns, and the desk's path recorded in the Core | C5, C6 | ✅ Done |
| [CV-015.DS-003](ds-003-the-role-knows-the-territory/index.md) | The Role Knows the Territory | The persona conversation sees the panorama of active Journeys, the persona is recorded per turn, and its memories are tagged by the Journey they concern and appear in that Journey's Memory view with persona and origin | C7, C8, C9 | ✅ Done |
| [CV-015.DS-004](ds-004-the-personas-views/index.md) | The Persona's Views | The persona's place shows the Journey's views in the same positions, named for a Role (Conversation, Desk, Journal, Memory coming soon, Briefing), under one Field Chamber; one form creates and edits the persona, behind the Journey's doors | none | ✅ Done |
| [CV-015.DS-005](ds-005-specific-conversations-and-carrying-the-thread/index.md) | Specific Conversations and Carrying the Thread | Specific conversations under the persona's row, renamed and deleted behind the Core's backup; a thread carried into a Journey, into a new or existing conversation prepared from it that leads back, with the passage in the persona's journal; and the persona's Memory showing what Mirror learned with it | C10 (narrowed to delete and inspect) | ✅ Done |
| [CV-015.DS-006](ds-006-a-persona-at-work-is-seen-at-work/index.md) | A Persona at Work Is Seen at Work | A persona with a turn running or an answer not opened is a row in Activity, derived as a Journey's, with its conversations under it; its row in the Personas tab shows the same live mark; and the collapsed sidebar shows the personas' icons on the Personas tab | none | ✅ Done: `fb14e33c` |
| [CV-015.DS-007](ds-007-choose-who-answers/index.md) | Choose Who Answers | In a Journey's conversation a button under the composer fixes which persona answers until × gives the choice back to Mirror, and a persona named with `@` answers one message; a turn with no choice is routed as today | C11 | ✅ Done |

## Order

DS-001 comes first (Navigator, 2026-12-20): it proves that the sync between Pi, Nautilus and the Mirror
bears a persona subject, which is the named fear, before anything else depends on it. The opening not
chosen was the Core contracts first, behind a flag, with the app untouched until they exist. To prove
it sooner, DS-001 begins with a skeleton on a fixture Journey in a rehearsal home, with no Core change,
and swaps in the real Core changes in its second part (Navigator, 2026-12-20).

DS-002 needs DS-001. DS-003 needs DS-001 and can run beside DS-002. DS-004 needs DS-002 (the journal
it shows) and its own mockup before build. DS-005 needs DS-001 and comes last, because carrying the
thread is worth most once the persona knows the territory.

## How the Work Moves

- The app's work lives on a branch `cv-015-personas-beside-journeys` in its own worktree under
  `~/.cache/`, cut from `origin/main`, and reaches `main` by unit of coherence when the Navigator
  validates it.
- The Core's work lives in the Core checkout on this machine
  (`/Users/alissonvale/.mirror-journeys/vida-tecnica/desenvolvimento-de-produtos/mirror-mind/mirror-core/src`),
  on its own non-`stable` branch. The app receives it through a dev pin (a tarball packed from that
  commit, recorded in `mirror-host/pin.json` through `scripts/mirror_host_pin.mjs`). A unit of
  coherence that needs a Core change reaches `main` only after the Core is released and the official
  pin replaces the dev pin.
- Every suite and smoke, of the app and of the Core, runs in a clean environment with a throwaway
  `HOME`. The dev app binds a throwaway or rehearsal home, never production; one `tauri:dev` at a time.
- Every story passes only if a Journey conversation behaves exactly as before, with the existing suites
  green.
- DS-001's fixture Journey is scaffolding: compiled only into dev builds, run only in an opted-in
  rehearsal home, translated in one place at the host bridge, and deleted before the story reaches
  `main`.

## Open Before the Later Stories

- The exact reserved prefix, and whether the Core also refuses it as a persona id (DS-001's plan).
- Where a desk lives inside the home for the skeleton, and its relation to the home's `identity/`
  folder (DS-001's plan).
- Whether the Navigator confirms that the Core records each desk's path (DS-002).
- Whether personal personas read the full panorama or a filtered one, and whether the panorama rides
  the doorman's full and delta rhythm (DS-003; its plan proposes the full panorama for every held persona
  and the briefing's rhythm, D2 and D3).
- What the Journal view is called beside the person's own journal, `mm-journal` (DS-004; its plan proposes Journal, with a line that says whose record it is, D3).
- Where an act through the person's MCP tools belongs, since it writes to the world without leaving a
  file (DS-002 or DS-005).
- Whether the persona is held in the Journey conversation that receives a carried thread, which
  touches the routed-persona area kept out of scope (DS-005).
- Which personas can be talked to, and how one is hidden from the sidebar without deletion.

## The Candidates of 2026-11-07, Reconciled

The first candidate list was written before the design and said it would be rewritten by it.

| Former candidate | Where it went |
|------------------|---------------|
| DS-001 The Design on Paper | Answered by the exploration of 2026-12-19 and 2026-12-20 and its handoff. Its sketches move to the story that draws each surface: DS-001's surface is the existing conversation surface, DS-004 draws the persona's place |
| DS-002 Personas in the Sidebar | Built in part by CR221, CR222, CR223, CR218, CR234 and CR367 (list, search, ＋, menu, image). Recent, Pinned and a Tree for personas are not in the new Outcome; if wanted, they become Change Requests in the Refinement Workbench |
| DS-003 Talking With a Persona | Became DS-001 (the continuous conversation, held) and DS-005 (specific conversations) |
| DS-004 A Persona's Field and Canvas | Replaced by the desk (DS-002) and the views (DS-004). The canvas waits for a real case |
| DS-005 Creating and Editing Personas | Creating and deleting were built (CR222, CR223); editing is the persona screen (CR217), which becomes the Prompt view in DS-004 |

## Done Condition

A person opens a persona from the Personas tab and talks with it in a held conversation that sees the
active Journeys and runs at a desk set up on first use, with a briefing in the Core; the Journal,
Prompt and Settings views are in reach; a memory born there about a Journey appears in that Journey's
Memory view with the persona and its origin; and project work can be carried into a Journey as a seeded
conversation. Journey conversations behave as before. Every Core change used is in a released Core and
the official pin.

## Boundary

This CV does not move persona definitions out of the Mirror Core, does not create hidden Journeys,
does not change the persona routed inside a Journey, and does not bring back Mirror history (CR206).
Every Core change goes through the Core's own authorization, gates and release train.

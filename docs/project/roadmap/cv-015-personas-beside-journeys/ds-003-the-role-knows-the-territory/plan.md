[< Story](index.md)

# Delivery Story Plan - CV-015.DS-003 The Role Knows the Territory

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-22 with D1 to D11 and the appendix as proposed, built the same day, validated with one reservation and closed `done` the same day (app merge `fa0a3f19`, Core merge `61d44307`). The six stories are traceable
work packages of this one plan; the Navigator validates at the end of the story, not after each one.
The Core part (TS-1) is its own act, authorized in the Journey `mirror-core`.

## Delivery Story

The Role Knows the Territory. A persona at its desk sees the Journeys the person has in motion, each
with its stage and what it is about, so it can weigh one against another without being told what they
are. What the Mirror learns in that persona's conversation goes back to the Journey it concerns, and
shows in that Journey's Memory view with the persona and the way back to the conversation it came from.

## Pull

The Navigator asked on 2026-12-22 to plan DS-003 in detail ("Planeje em detalhes a DS-003 da CV-015"),
the same day DS-002 was closed `done` (app merge `81f4d57c`, Core merge `9c852ddc`, neither pushed nor
released). The order of the CV allows it: DS-003 needs DS-001, which is done, and DS-005 is worth most
once the persona knows the territory. By the Navigator's release strategy of 2026-12-21, its Core
changes join C1 to C6 on the Core's `main`, unreleased, and go out in the one release after C10.

## Objective

In the dev app on the dev pin, bound to a rehearsal home with a few Journeys at known stages, the
person asks a persona at its desk about their work and gets an answer that names the Journeys and where
each one stands, without having said so; asked about a subject that belongs to no Journey, the persona
proposes creating one or asks where it belongs. After the conversation has been quiet long enough for
the Mirror to learn from it, a memory about one of those Journeys appears in that Journey's Memory view,
carrying the persona's name and opening the persona's conversation; a memory that concerns no Journey
appears in none. A Journey conversation and its memories behave as before.

## Child Work Packages

- [CV-015.DS-003.TS-1](cv-015-ds-003-ts-1-the-core-gives-a-held-persona-the-territory/index.md) (Core)
- [CV-015.DS-003.TS-2](cv-015-ds-003-ts-2-the-dev-pin-follows-the-cores-territory-branch/index.md)
- [CV-015.DS-003.TS-3](cv-015-ds-003-ts-3-the-journey-turn-and-its-memories-stay-as-they-are/index.md)
- [CV-015.DS-003.TS-4](cv-015-ds-003-ts-4-the-way-back-from-a-memory-to-its-persona/index.md)
- [CV-015.DS-003.US-1](cv-015-ds-003-us-1-the-persona-answers-knowing-the-territory/index.md)
- [CV-015.DS-003.US-2](cv-015-ds-003-us-2-what-a-persona-learns-returns-to-its-journey/index.md)

## Prepare

**What exists today, read from the code on 2026-12-22 (not run).** The app's `main` at `33da46a7`
(DS-001 and DS-002 merged) and the Core's `main` at `9c852ddc` (RS012 and RS013 merged).

- **A held persona's context has no view of the Journeys.** `loadMirrorContext`
  (`ts/src/mirror/context.ts`) adds the identity layers, the held persona's prompt and briefing (CR238),
  the knowledge layer and, for a Journey turn only, `journey/<id>`. On a held turn no Journey layer is
  loaded (CR237). The delta (`runDelta`, `ts/src/mirror/doorman.ts`) re-delivers a persona's prompt and
  briefing only when new or revised, by a sha256 fingerprint kept in the session's metadata
  (`doorman_personas`, `doorman_persona_briefings`); `forgetDoormanDelivery` clears both after a
  compaction, so the next turn is full again.
- **The Journeys' stage is already in the Core, as a line.** A Journey's content carries
  `**Status:**` and `**Stage:**` lines and a `## Description`; `buildJourneyTree`
  (`ts/src/journey/journeyTree.ts`) reads name, status, stage, description and parent;
  `listActiveMirrorJourneys` (`ts/src/mirror/orchestration.ts`) lists the active ones with a
  description cut at 150 characters, and reception's `formatJourneys` (`ts/src/mirror/reception.ts`)
  cuts at 120. Statuses the Core accepts: `active`, `completed`, `paused`, `planned`.
- **A persona's conversation is never learned from.** The host's learning pass,
  `learnFromConversations` (`ts/src/conversation/learnFromConversations.ts`), selects only
  conversations of the host's interface that are not ended and have a Journey
  (`c.journey IS NOT NULL`); the terminal's `runConversationExtraction`
  (`ts/src/conversation/extraction.ts`) returns at once for a conversation with no Journey. So the
  CV's line "today's untagged memory with the persona is the fallback" does not hold: a held persona's
  conversation yields no memory at all. The app runs the pass in a second host
  (`src-tauri/src/mirror_learning.rs`): a minute after launch, then every ten minutes, only with no turn
  running, over conversations whose newest message is at least 30 minutes old.
- **The extractor guesses a Journey without a list.** `EXTRACTION_PROMPT`
  (`ts/src/extraction/prompts.ts`) asks for `"journey": "slug or null"` and gives the model no list of
  Journeys. The terminal's extraction files a named slug only if a Journey has it (`journeyToFile`), else
  under the conversation's Journey; the host's `learnPiece` does not check the slug at all.
- **The Journey's Memory view already reads persona and origin.** The host's `listJourneyMemories`
  (`mirror-host/host.mjs`) reads `persona` and `conversation_id` with each memory of a Journey;
  `JourneyMemoryPanel.tsx` shows the persona's id as a tag and an "Open the conversation" link when
  `memoryConversationTarget` (`src/domain/journeyMemory.ts`) finds the conversation among the
  Journey's own (a Desktop conversation's generation, the Journey's thread, or Mirror history). A
  persona's conversation is in none of them, so a memory born there would show no way back.
- **The persona's conversation is found by its subject key.** `persona--<id>` is parsed only by the
  subject module on each side (`src/domain/conversationSubject.ts`,
  `src-tauri/src/conversation_subject.rs`); the persona's thread records the Mirror Conversation id of
  each generation, as a Journey's does.
- **The manual.** `docs/manual/guide/personas.md` (DS-002) covers talking with a persona and its desk.
  No page describes the Journey's Memory view.

**The production home, read only** (`immutable=1`, nothing written; `front-door.log` unchanged at
07:15:28): 77 Journeys, 66 with `**Status:** active`, 7 completed, 2 superseded, 1 paused, and 1 with no
Status line at all, which is this Journey, `mirror-desktop`, whose content opens with its Stage. Of the
active ones, 58 carry a Stage, mostly short ("Starting" for many); `mirror-desktop`'s is over 2,000
characters. Rendered as the tree D1 proposes, the 67 Journeys in motion make **12,306 characters** with
a description cut at 120 characters (4,807 with the stage alone). 3,653 memories, 342 with no Journey,
2,001 with a persona. No conversation is held to a persona yet, so a release that opens learning to held
conversations learns from nothing old.

**The rehearsal home** `~/Mirror Homes/cv015-personas-p2` has one Journey (`personal-growth`), no
memories, and three conversations held to a persona.

**Numbers.** Baselines are taken at the first step of implementation, in a clean environment with a
throwaway `HOME`, before any change; the last counts on the merged `main` (vitest 4,546 passed and 11
skipped in 513 files after the runtime was rematerialized) are the reference, not a promise.

**Risks.**

- **The panorama is the whole of a person's life.** On this installation it names health, family,
  finances and books beside the products, and every persona reads it, personal ones too. Held by D3 (one
  rule for every persona, said on the manual page) and by the panorama carrying only what the Journey's
  own briefing already declares (name, stage, description), never memories or briefings.
- **A full turn grows by about 3,000 tokens here.** Paid on a held persona's full load (its first turn
  and after a compaction) and on a delta only when a Journey changed (D2). Measured in US-1 by the length
  of a full context, not optimized.
- **The extractor can misfile.** A memory filed under the wrong Journey shows in that Journey's Memory
  view. Held by the list being only the Journeys in motion, by the rule "only when it clearly concerns
  one", by any slug outside the list falling to none (D7), and by a validation step that reads what was
  filed.
- **The Journey extraction's bytes are graded.** The Core's extraction prompts are compared against an
  oracle corpus; a Journey conversation's prompt must stay byte for byte as it is. The panorama goes only
  into a held persona's piece (D7), and TS-1 pins the Journey's bytes before the change.
- **Learning a persona's conversation is new spend.** Until now it cost nothing because it was never
  learned; it now costs the extraction and embedding calls a Journey conversation costs, plus the list.
- **The old conversations with no Journey must stay as they are.** 165 such conversations exist in
  production. Only a conversation held to a persona, which only a host makes (CR236), is selected (D6).
- **The learning pass waits half an hour.** Validation needs the conversation quiet for 30 minutes and
  a run after that (up to ten more). Said in the test guide; no dev shortcut is added.
- **The real host cannot learn or deliver without a key.** As in DS-002, the panorama reaching only a
  held turn is proven by the Core's tests (stub providers) and seen by the Navigator; the learning pass
  selecting a held conversation is proven on the real host by its `no_key` refusal, which it gives only
  when it found work.
- **`mirror-desktop` has no Status line.** A panorama filtered on `active` alone would leave out this
  very Journey. D1 reads a missing Status as in motion.
- **Registry consumers.** A persona key must not reach a Journey-registry consumer. TS-4 finds the
  persona's conversation through the subject module and never hands `persona--<id>` to
  `listJourneyMemories` or to any Journey view.

## Decisions to Confirm Before Implementation

1. **D1, what the panorama carries.** The Journeys in motion: those whose Status is `active` and those
   with no Status line (as `mirror-desktop`), never `completed`, `paused`, `planned` or any other.
   Drawn as the Journey tree (parents first, children indented under them, the tree's own order), one
   line each: the Journey's name, its id in backticks, its Stage cut at 160 characters, and its
   Description cut at 120, each part only when present. A child whose parent is not in motion is drawn
   as a root. Nothing else: no memories, no briefing text beyond those lines, no folders. Set aside: the
   stage alone (4,807 characters here, but "Starting" says nothing of what a Journey is); a flat list
   (the areas of life are what lets a Role see the shape of the territory); paused and planned
   Journeys (they are not in motion; a Role that needs them asks). Proposed: yes.
2. **D2, its rhythm.** The panorama rides the doorman's full and delta rhythm, as the briefing does
   (CR238): always on a held persona's full load, and on a delta only when its fingerprint differs from
   the one the conversation holds, under a new session metadata key `doorman_panorama`, headed as a
   revision that replaces the earlier one. `forgetDoormanDelivery` clears it with the others. Set aside:
   every turn (3,000 tokens a turn for a territory that changes a few times a week) and the full load
   only (a Journey created at the desk would stay unseen until the next compaction). Proposed: yes.
3. **D3, who reads it.** Every persona held in its own conversation reads the whole panorama, the
   personal ones too. The Mirror is one person's; the memories of every Journey already reach any turn by
   relevance; and nothing records which Journeys belong to which Role, so a filter would be a new
   per-persona setting with no case yet. The manual page says it. Set aside: a filtered panorama for
   personal personas (left for a Change Request when a case asks). Proposed: yes.
4. **D4, where it sits and where it never goes.** In the context of a held persona's turn, after
   `persona_briefing/<id>`, as `=== panorama ===` with one opening line (appendix). Never on a Journey
   turn, never for a persona the doorman routes inside a Journey, never on a turn with no subject, and
   never on the terminal (only a host holds a persona). No new call: `deliverMirrorContext` keeps its
   request and answer. Proposed: yes.
5. **D5, C8 leaves DS-003.** The persona recorded per turn in message metadata was asked by the
   exploration for a usage history in Settings, which the exploration itself replaced with the Journal.
   Nothing in DS-003 would read it, and in a persona's conversation every turn is already that persona's
   (the held persona, CR236). Recording it with no reader is a write that waits for a purpose. Proposed:
   C8 leaves DS-003 and the CV's Core table marks it set aside, to come back as a Core Change Request
   when a view asks for it; the CV's Outcome loses "the persona is recorded per turn". The alternative,
   if the Navigator keeps it: the app sends, with each assistant message it appends, the persona the
   turn's `deliverMirrorContext` answered with; the Core validates it (an existing persona; the held one
   in a held conversation) and records it as `mirrorAppend.persona`, beside the schema version; a
   Journey turn's routed persona is recorded too; a third story in the Core request and a story in the
   app (the outbox carries the persona from the turn's correlation).
6. **D6, which conversations are learned from.** `learnFromConversations` selects, beside today's,
   the host's conversations held to a persona (no Journey, `held_persona` in the metadata), with the same
   idle rule, watermark, pieces and failure count. A conversation with no Journey and no held persona is
   never selected, so the 165 older ones stay as they are. The terminal's `runConversationExtraction`
   does not change (a held conversation is a host's and is never ended by it). Proposed: yes.
7. **D7, each memory's Journey.** For a piece of a held persona's conversation, the extraction prompt
   gains one section with the Journeys in motion, flat, one line each (`- <id>: <name>. <description cut
   at 120>`), and the rule of the appendix. A memory is filed under the Journey the model names only when
   that id is in the list; otherwise under none. Its persona is always the held persona, whatever the
   model says; its conversation is the persona's Mirror Conversation, as today. Tasks extracted from the
   same piece follow the same rule. A Journey conversation's piece is unchanged, byte for byte. Set
   aside: filing every memory of the persona's conversation under none (the exploration's point is that
   what is learned at the desk returns to its territory), and accepting any existing slug (a completed
   Journey would take memories nobody looks for). Proposed: yes.
8. **D8, the way back in the Memory view.** A Journey's Memory view shows each memory's persona by its
   name when the Mirror knows it, its id otherwise, for every memory (a routed persona's too). When the
   memory was born in a persona's conversation, "Open the conversation" opens that persona's place on
   its Conversation view; the app finds it through the subject module, from the memory's persona and the
   Mirror Conversation ids of that persona's thread, and never guesses from ids. Memories that concern no
   Journey have no view in this story. Set aside: a "from a persona" marker beside the name (the name
   with the link already says it); a Memory view in the persona's place (DS-004 draws the place).
   Proposed: yes.
9. **D9, the manual.** `docs/manual/guide/personas.md` gains two questions, "What does a persona know
   of my Journeys?" and "Where does what a persona learns go?", with its Portuguese pair, and its
   `covers:` header names `src/domain/journeyMemory.ts` and `src/app/JourneyMemoryPanel.tsx`. Words in
   the appendix. Proposed: yes.
10. **D10, the Core's delivery.** A new Refinement Story in the Core, proposed RS014 "The Territory for
    a Held Persona", with two Change Requests numbered by the Core when captured (its next free number is
    CR240): C7 and C9. Built on a short branch cut from the Core's `main` at `9c852ddc`, test first, with
    the Core's gates in a clean environment; merged with `--no-ff` when the Navigator closes it, not
    released, not pushed. No call is added and none changes its shape. The request is
    [core-request-c7-c9.md](core-request-c7-c9.md). One finding goes with it and is not absorbed: the
    host's `learnPiece` files a Journey conversation's memory under any slug the model names, unchecked,
    where the terminal's extraction checks it. Proposed: yes.
11. **D11, the branch.** A new branch `cv-015-ds-003-the-territory` in the worktree
    `~/.cache/nautilus-cv015`, cut from the local `main` at `33da46a7`. The repository's rule says
    capability work is cut from `origin/main`; that would lose DS-001 and DS-002, which are merged into
    the local `main` and not pushed. The build folder stays shared. Proposed: yes.

## Scope

- **TS-1 (Core, C7 and C9)** builds D1, D2, D4, D6 and D7 in the Core, with its own tests: the panorama
  composed from the Journey rows (statuses, missing Status, tree order, cuts, orphans), delivered on a
  held persona's full turn and on a delta only when revised, cleared on a compaction, absent from a
  Journey turn, a routed persona and a turn with no subject; `learnFromConversations` selecting held
  conversations and never one with neither subject; a held piece's prompt with the list and a Journey
  piece's prompt unchanged byte for byte; filing by the list, persona always the held one, tasks by the
  same rule. Every existing doorman, context, reception, extraction and learning suite passes unchanged.
- **TS-2** repins the worktree to TS-1's branch commit through `scripts/mirror_host_pin.mjs`, the dev pin
  shape DS-001 made, and runs every suite and the real-host tests on it.
- **TS-3** writes, before any change, the tests that pin today's Journey side as the app sees it: the
  Journey turn's context request, the learning request (`learning_params`), the Memory view of a routed
  persona's memory, and `memoryConversationTarget` for each existing target. After, the fences: no
  persona key reaches `listJourneyMemories` or a Journey view, and the learning request is the same for
  both subjects.
- **TS-4** extends `memoryConversationTarget` with a persona target (`{ kind: "persona_conversation",
  personaId }`), found through the subject module from the memory's persona and that persona's thread
  generations; adds the persona's display name to the memory's tag, falling back to the id; pure, with
  tests on fakes.
- **US-1** proves in the dev app that a held persona answers knowing the territory and proposes a
  Journey for a subject that has none; prepares the rehearsal home's Journeys; writes the manual's first
  question.
- **US-2** wires the persona target in `JourneyMemoryPanel.tsx` and `App.tsx` (opening the persona's
  place on its Conversation view), proves on the real host that the learning pass now finds a held
  conversation's work (its `no_key` refusal), and writes the manual's second question. English copy,
  light themes through `--ui-text` and `--ui-muted`, tests with `renderToStaticMarkup`.

## Non-Goals

- C8, the persona recorded per turn (D5), unless the Navigator keeps it.
- A view of the memories that concern no Journey, and the Journal, Prompt and Settings views (DS-004).
- Specific conversations and carrying a thread into a Journey (DS-005).
- A filtered panorama per persona (D3), and paused or planned Journeys in it (D1).
- Changing how a Journey conversation is learned from, including the unchecked slug in `learnPiece`
  (recorded for the Core, not fixed here).
- Learning from the older conversations with no Journey, and the terminal's extraction.
- Writing a Status line into `mirror-desktop`'s briefing; the rule reads its absence instead.
- Any release, tag, push, version bump or merge into the app's `main`.

## Acceptance Behavior

```text
Given the dev app on the dev pin, bound to the rehearsal home with the Journeys the agent prepared
When the Navigator asks the Strategist, at its desk, which of their fronts is closest to earning
Then the answer names those Journeys and the stage each is at, though the conversation never named them

Given the same conversation
When the Navigator brings a subject that belongs to none of those Journeys
Then the Strategist says it belongs to none and proposes creating one, or asks where it belongs

Given a Journey's stage changed after the conversation began
When the next persona turn runs
Then the context carries the panorama again, marked as replacing the earlier one, and only that turn

Given a Journey conversation in the same app
When it turns
Then its context has no panorama, as before

Given the Strategist's conversation quiet for more than 30 minutes, and a learning run after that
When the Navigator opens the Journey the conversation spoke about, on its Memory view
Then a memory from that conversation is there, tagged Strategist,
  and Open the conversation opens the Strategist's place on its Conversation view

Given a memory of that conversation that concerned no Journey
When the Navigator looks for it in the Journeys' Memory views
Then it is in none of them

Given a memory a Journey conversation produced, with a routed persona
When the Navigator opens it in the Memory view
Then it shows that persona's name and opens the Journey's own conversation, as before
```

## Implementation Contract

- **Test first, one story at a time:** TS-3's pinning tests first; TS-4 (pure, on fakes); TS-2 when
  TS-1's commit exists, then the real-host tests; TS-3's fences; US-1; US-2. Each story starts with its
  failing test and lands in its own commit (`CV-015.DS-003.TS-4: ...`) saying why it exists.
- **Where the work lives.** App code on the branch `cv-015-ds-003-the-territory` in the worktree
  `~/.cache/nautilus-cv015` (D11). Core code on its short branch in the Core's own checkout, under the
  authorization given in `mirror-core`. The shared checkout stays on `main` and takes only documentation
  records, staged by path.
- **Suites** in a clean environment with a throwaway `HOME`, detached from this shell's `MIRROR_*`
  variables; cargo with `CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target`; cargo and vitest never in
  parallel; real-host tests with `MIRROR_HOST_RUNTIME` on the dev pin's runtime. After any roadmap edit,
  `npm run -s roadmap:check`.
- **No production home, no `~/.mirror-minds` path, no real Journey's folder and no `~/Mirror Personas`
  is touched by any test or run.** The rehearsal home is written only by the agent's preparation (US-1)
  and by the dev app, both naming the home explicitly.
- **Nothing outside the children is absorbed.** A finding is recorded and brought to the Navigator.
- **The records follow the code:** story statuses, the DS and CV rows and the canvas move in the same
  turn as the stories, on `main`, by path.

## Validation Route

The agent runs the suites after each story and records them in [the test guide](test-guide.md). The
Navigator validates once, at the end, in the dev app opened from the worktree, bound to the rehearsal
home `~/Mirror Homes/cv015-personas-p2` (the previous binding kept beside and restored afterwards),
after the agent adds the Journeys the test guide lists. The learning step needs the conversation quiet
for 30 minutes and the app left open for the next run. The turn that asks for validation gives the exact
command. The steps, with pass and fail conditions, are in the test guide.

## Stop Conditions

Stop and ask the Navigator if: the baseline suites are not green before any change; the dev app is
found bound to the production home; any step would write outside the rehearsal home or the worktree;
the Core's answer to the request differs from D1, D2, D6 or D7 in a way the app would have to follow; a
Journey conversation's extraction prompt cannot stay byte for byte; the panorama cannot be delivered
without touching the routed persona's path; or the scope no longer fits what is found.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval confirms D1 to D11 as
proposed (or as corrected) and the appendix's words, and authorizes local implementation and local
commits of the app's five stories (TS-2, TS-3, TS-4, US-1, US-2) and the preparation of the rehearsal
home, nothing else. The Core's TS-1 needs its own authorization in `mirror-core`. Pushing, any release,
any merge into either `main` and closing stories `done` remain the Navigator's explicit words.

---

## Appendix: the Words for Approval

These are the texts the Core will deliver and the app will show, held by TS-1's and US-2's tests: a
change here is a change there. The Core may adjust the panorama's and the extraction's wording in its
own review; the app follows what the Core settles.

### The panorama, as the Core delivers it

```text
=== panorama ===
The Journeys the person has in motion, as a tree, each with its stage and what it is about. A Journey's id, in backticks, is how the Mirror names it.

- Vida Empreendedora (`vida-empreendedora`): Starting
  - Software Zen (`softwarezen`): Hibernação operacional: manutenção mínima, migração gradual do acervo para o YouTube e modernização segura (nov/2026). <description cut at 120>
```

A revision on a delta is headed `=== panorama (revised: replaces the earlier panorama in this
conversation) ===`, as a revised persona section is (CR206).

### The section added to a held persona's extraction

```text
## Journeys in motion

This conversation belongs to no Journey: it is held to the persona `<id>`. These are the Journeys the person has in motion. Set "journey" to the id of the one a memory concerns only when it clearly concerns one of them; otherwise set it to null. Never use an id that is not in this list.

- <id>: <name>. <description cut at 120>
```

### The manual's two questions (English; the Portuguese pair follows them)

**What does a persona know of my Journeys?** At its desk, a persona sees the Journeys you have in
motion: each one's name, its stage and a line of what it is about, as your Journeys' own briefings say
them, drawn as your tree. It sees all of them, whichever persona it is, and nothing more of them: not
their conversations, files or briefings. When a Journey changes, the persona sees the change on its
next turn. When you bring up something that belongs to none of them, it says so and proposes creating
one, or asks you where it belongs.

**Where does what a persona learns go?** As in a Journey, the Mirror learns from a persona's
conversation once it has been quiet for half an hour. What it learns about one of your Journeys goes to
that Journey, and you find it in the Journey's Memory view with the persona's name; Open the
conversation takes you back to the persona's place. What concerns none of your Journeys stays with the
persona, in the Mirror, and is not shown in any Journey.

### The Memory view

| Where | English copy |
|-------|--------------|
| The memory's persona tag | the persona's name, else its id (today: always the id) |
| The link | `Open the conversation` (unchanged; for a persona's memory it opens the persona's place) |

_Approval and lifecycle state are tracked by the Builder runtime, not duplicated in this plan._

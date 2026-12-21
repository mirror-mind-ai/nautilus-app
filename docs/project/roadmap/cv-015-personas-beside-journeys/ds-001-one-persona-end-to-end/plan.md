[< Story](index.md)

# Delivery Story Plan - CV-015.DS-001, Part 1

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-21 with the six decisions as proposed ("Aprovo o
plano da parte 1 com as seis decisões como propostas. Pode começar pela TS-1."). The six Part 1
stories are traceable work packages of this one plan; the Navigator validates at the end of the part, not after each one. Part 2
(TS-6 to TS-9, US-2) is planned in an addendum to this file when the Navigator authorizes the Core
work, which is its own act.

## Delivery Story

One Persona, End to End. This plan covers Part 1, the skeleton on a fixture: every app-side seam is
production code from the first day, and only the Mirror's side is borrowed through a dev-only fixture
Journey in a rehearsal home, so the sync is proven before any Core change exists.

## Pull

The Navigator pulled DS-001 on 2026-12-21, after rewriting it in two parts on his word of 2026-12-20:
"Quero o esqueleto com a Journey de fixture num home de ensaio. Reescreva o DS-001 em duas partes."
Part 1 comes first because it answers the capability's named fear, whether the stabilised sync between
Pi, Nautilus and the Mirror bears a second kind of subject, with no Core round, no release and no
change to what ships.

## Objective

In the dev app bound to an opted-in rehearsal home, the Strategist holds one continuous conversation:
each turn settles in the three bodies for real against the pinned Core `mirror-mind@0.45.0-next.1`, an
entry pair in a Pi session at the persona's desk, a record `settled` in the turn journal, and messages
`accepted` in a real Conversation of the rehearsal home's database. The conversation is there again
after a restart, and a Journey conversation in the same app turns exactly as before.

## Child Work Packages

- [CV-015.DS-001.TS-1](cv-015-ds-001-ts-1-one-subject-module-on-each-side/index.md)
- [CV-015.DS-001.TS-2](cv-015-ds-001-ts-2-a-fixture-journey-in-a-rehearsal-home/index.md)
- [CV-015.DS-001.TS-3](cv-015-ds-001-ts-3-provision-a-persona-conversation/index.md)
- [CV-015.DS-001.TS-4](cv-015-ds-001-ts-4-run-and-settle-a-persona-turn/index.md)
- [CV-015.DS-001.TS-5](cv-015-ds-001-ts-5-the-journey-turn-stays-as-it-is/index.md)
- [CV-015.DS-001.US-1](cv-015-ds-001-us-1-talk-with-a-persona-on-the-skeleton/index.md)

Part 2's stories (TS-6 to TS-9, US-2) are out of this plan.

## Prepare

**What exists today, read from the code on 2026-12-21 (not run).**

- **The four seams of a turn.** The prompt envelope is composed by `createMirrorRuntimePrompt`
  (`src/agent/piProcessStream.ts:74`); the working folder by `resolved_journey_workspace`
  (`src-tauri/src/main.rs:8567`) over `journey_workspace.rs`, whose plan refuses a path inside the
  Mirror home for a Journey; the Mirror context by `mirror_context::prepare_turn`
  (`src-tauri/src/mirror_context.rs:307`); delivery by the outbox drained into
  `appendConversationMessages`.
- **Both Core calls that require a Journey pass through the Rust bridge.** Provisioning reaches
  `mirror_host_bridge::ensure_conversation` (`src-tauri/src/mirror_host_bridge.rs:237`), which already
  checks that the Journey the Core returns equals the one sent; the append has one call site,
  `src-tauri/src/main.rs:8170`, through `mirror_host_bridge::request_for`. The open check in the DS
  index is answered: one translation point at the bridge covers both calls.
- **The pinned Core.** `ensureConversation` requires an existing Journey (`requireJourney`,
  `ts/src/conversation/hostCalls.ts:153`) and marks the host's authority on the Conversation (CR216);
  `appendConversationMessages` rejects `journey_mismatch` (`ts/src/conversation/append.ts:350`);
  `deliverMirrorContext` accepts a null `journeyId` and still routes personas (the doorman).
  `addJourney` and the rename refuse any slug with a double hyphen (`isKebabSlug`,
  `ts/src/util/slug.ts:48`), and the terminal's `journey create` goes through `addJourney`
  (`ts/src/frontDoor/journeyCallsRoute.ts:199`): `persona--<id>` is already refused as a Journey slug
  today, and `fixture-persona-<id>` is accepted.
- **The key fits the app's pipes.** `sanitize_journey_id` (`src-tauri/src/main.rs:11351`) and the
  frontend's id pattern accept `persona--<id>` (read during the exploration).
- **The surface.** The sidebar has the Personas tab (CR367); `personaOpener.ts` opens the persona
  screen CR217 built, with images and medals (CR218, CR234). Nothing opens a persona conversation.
- **The dev route.** `scripts/dev_ts_home.mjs <absolute path> [--user <name>] [--bind]` creates a dev
  home through the pinned Core, refuses any path under `~/.mirror-minds`, and `--bind` writes
  `runtime-home.v2.json` into the dev app's data folder, refusing to overwrite one.
- **A home's root today** (production home, read only): `backups/`, `conversas/`, `extensions/`,
  `identity/` (holding `identity/personas/`, the persona identity layer), `local-routing/`,
  `memory.db` and its companions. No root `personas/` exists.

**Numbers.** The suite baselines are recorded at the first step of implementation, in a clean
environment with a throwaway `HOME`, before any change. Earlier counts are not restated here; the
baseline taken at the start is the one the end is compared with (CV-017.DS-001's lesson).

**Risks.**

- **The production home.** Every run binds a rehearsal home. Before the first dev run the agent reads,
  without changing, which home the dev app is bound to; the previous binding is kept beside
  (`runtime-home.v2.json.<name>`) and restored, and one `tauri:dev` runs at a time. If the dev app is
  found bound to the production home, the run waits for the Navigator.
- **A desk inside the Mirror home puts Pi's working folder beside `memory.db`.** Accepted for the
  skeleton because the home is a throwaway; the real desk home is DS-002's decision
  (`~/Mirror Personas/<persona>/` in the exploration). The persona branch must not weaken the Journey
  rule that refuses an inside-home workspace.
- **The fixture could leak.** Held by the feature (release builds do not compile it), by the opt-in
  marker, by the translation living only at the bridge, and by Part 1 never merging: the branch reaches
  `main` only after TS-8 deletes the fixture.
- **A seam that forgets to branch** sends the raw persona key as a Journey id. No home registers
  `persona--<id>` as a Journey, so `requireJourney` refuses it and nothing lands on a real Journey; the
  deliberate proof of this fence is TS-9's, in Part 2.
- **The doorman still routes in Part 1**, so an answer in the persona's conversation may be signed by
  another persona. A named limit, not a defect: holding the persona is C3, swapped in by TS-8; US-2
  validates it.
- **The registry's consumers.** `src/app/App.tsx` (about 10,300 lines, about 428 `journeyId`
  mentions) looks keys up in the Journey registry in many places. TS-5's audit lists each consumer and
  shows it never receives a persona key.
- **Windows.** The code builds paths with `Path` joins and the tests assume no `/`. The Windows
  workflow runs on push; this branch is not pushed during Part 1, so Windows is first exercised when
  the Navigator says to push. Validation is on macOS.

## Decisions to Confirm Before Implementation

1. **The reserved prefix** is `persona--`, giving keys such as `persona--estrategista`. It passes the
   app's pipes, is safe as a folder name on Windows, and the pinned Core already refuses it as a
   Journey slug. Proposed: yes.
2. **The fixture.** A Rust feature `persona-skeleton`, compiled only into dev builds; the fixture
   Journey `fixture-persona-<id>`, registered with no project path through the Core's own `addJourney`
   on the first open of a persona; the translation only at the bridge, in TS-1's Rust module's
   Core-facing side; Journeys and Activity hide any slug the module recognizes as a fixture.
   Proposed: yes.
3. **The rehearsal home and its fence.** The home is made by `scripts/dev_ts_home.mjs` under a test
   folder the Navigator names (never under `~/.mirror-minds`, `~/Mirror Journeys` or
   `~/.mirror-journeys`), with an `estrategista` persona seeded for the test with a neutral prompt,
   not the production one. The opt-in is a marker file at the home's root, proposed
   `rehearsal-home.json`, written by the person or the script, never by the app. The fence is the
   feature AND the marker: anywhere else, opening a persona's conversation refuses with a plain
   message and makes nothing. Proposed: yes.
4. **The skeleton's desk** is `<home>/personas/<persona-id>/`, made empty on first open. It sits
   beside `backups/`, `extensions/`, `identity/` and `local-routing/`, and its name echoes
   `identity/personas/`, which holds identity, not desks; if that adjacency misleads, the alternative
   is `persona-desks/`. The home's backup zips it, which is fine for a throwaway home. Proposed:
   `personas/`.
5. **What the click does.** Clicking a persona in the Personas tab opens its place with two views,
   Conversation and Prompt (the CR217 screen unchanged), following CR221's rule that the place is
   final and what a click does grows. Outside the fence, Conversation says it is not available yet.
   Proposed: yes.
6. **The validation persona** is the Strategist (`estrategista`), whose context is not personal.
   Proposed: yes.

## Scope

- **TS-1** adds the two subject modules, the only code that knows the prefix: proposed
  `src/domain/conversationSubject.ts` and `src-tauri/src/conversation_subject.rs`. Pure, test first;
  the Rust module's Core-facing side is where TS-2 puts the fixture translation.
- **TS-2** adds the feature, the fence (feature + marker), the fixture registration through the
  bridge, the translation in `ensure_conversation` and the append path, and the list filter. A test
  proves the release build compiles none of it.
- **TS-3** branches the provisioning commands (`provision_journey_thread`,
  `create_desktop_conversation`, `provision_mirror_conversation`) on the subject: bare desk inside the
  home, thread and catalog under the persona key in the same files and schemas, one Mirror
  Conversation through the bridge, idempotent on reopen.
- **TS-4** branches the four seams of a turn: persona authority envelope in
  `createMirrorRuntimePrompt`, the desk as cwd, `prepare_turn` with no Journey layer, settlement
  through the same journal and outbox. Steering, cancellation and recovery unchanged.
- **TS-5** pins today's Journey turn with tests written before the persona code, and audits the
  Journey-registry consumers; it closes after TS-4 with the suites green.
- **US-1** routes the persona click to its place with the Conversation and Prompt views, English
  copy, light themes through `--ui-text` and `--ui-muted`, macOS 12 floor, tests with
  `renderToStaticMarkup`.

## Non-Goals

- Any Core change, and anything of Part 2: the real subject, holding the persona, the fail-closed
  proof, the dev pin, the swap. Part 2 enters this plan as an addendum when the Navigator authorizes
  the Core work.
- The desk's setup files, the briefing in the Core, the desk path recorded in the Core, and the final
  desk location (DS-002); memory tagging and the panorama (DS-003); Journal and Settings views and the
  place's drawing (DS-004); specific conversations and carrying a thread (DS-005).
- Routed personas inside a Journey conversation: untouched.
- A release, a tag, a push, a version bump, or any merge of this branch into `main`.
- The manual: no page covers personas; US-2 carries the manual line in Part 2.

## Acceptance Behavior

```text
Given the dev app built with the feature, bound to a rehearsal home with the marker and the seeded persona
When the Navigator clicks the Strategist and sends a message
Then the persona's place opens on Conversation beside Prompt,
  the turn streams and settles,
  a Pi session pair exists at <home>/personas/estrategista/,
  the turn journal record is settled with the Mirror receipt accepted,
  and the rehearsal home's database holds the Conversation under fixture-persona-estrategista
  with the host authority mark

Given the app restarts
When the Navigator clicks the Strategist again
Then the same conversation is there

Given a Journey in the same app
When its conversation turns
Then its envelope, cwd, context, append and settlement are those of today, and the suites stay green

Given a release build, or a home without the marker
When a persona's conversation is opened
Then it refuses with a plain message and nothing is made
```

## Implementation Contract

- **Test first, one story at a time:** TS-1 with TS-5's pinning tests first, then TS-2, TS-3, TS-4;
  TS-5 closes after TS-4; US-1 last. Each story starts with its failing test and goes green before the
  next begins; each lands in its own commit (`CV-015.DS-001.TS-1: ...`) explaining why it exists.
- **Where the work lives.** Code on the branch `cv-015-ds-001-one-persona-end-to-end` in the worktree
  `~/.cache/nautilus-cv015`, cut from `origin/main`. The shared checkout stays on `main` and takes
  only documentation records, staged by path. Part 1 never merges.
- **Suites** run in a clean environment with a throwaway `HOME`, detached from this shell's
  `MIRROR_*` variables; cargo and vitest never in parallel; cargo runs with and without the feature.
  After any roadmap edit, `npm run roadmap:check` in a clean environment.
- **Nothing outside the children is absorbed.** A finding (a seam that cannot branch without the Core,
  a defect in a neighbour) is recorded and brought to the Navigator, not built here.
- **No real Journey's folder, no production home and no `~/.mirror-minds` path is touched by any test
  or run.**
- **The records follow the code:** story statuses, the DS and CV rows and the canvas move in the same
  turn as the stories, on `main`, by path.

## Validation Route

The agent runs the suites after each story and records the results in [the test guide](test-guide.md).
The Navigator validates at the end of Part 1, in the dev app opened from the worktree (the turn that
asks for validation gives the exact command, after binding the rehearsal home with the previous
binding kept beside): click the Strategist, read the two views, send a message, watch it stream and
settle, restart the app and find the conversation, open a Journey and see it unchanged, and read the
three bodies in the rehearsal home. The fence is checked by opening a persona in a home without the
marker. Pass and fail conditions per step are in the test guide.

## Stop Conditions

Stop and ask the Navigator if: the baseline suites are not green before any change; the dev app is
found bound to the production home; any step would write outside the rehearsal home, the test folder
or the worktree; a seam cannot branch without a Core change beyond what the fixture borrows; the
fixture would have to leak past the bridge to work; or the plan's scope no longer fits what is found.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval confirms the six
decisions as proposed (or as he corrects them) and authorizes local implementation and local commits
for the six Part 1 children, nothing else. Pushing, any release, any merge into `main`, closing
stories `done`, the Core authorization and Part 2's addendum remain the Navigator's explicit words.

---

_Approval and lifecycle state are tracked by the Builder runtime, not duplicated in this plan._

[< Story](index.md)

# Delivery Story Plan - CV-015.DS-002 The Desk

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-21 with the eleven decisions and the appendix's words as
proposed ("Plano aprovado. onze decisões e textos aprovados. Implemente."). The eight stories are
traceable work packages of this one plan; the Navigator validates at the end of the story, not after
each one. The Core part (TS-1) is its own act, authorized in the Journey `mirror-core`.

## Delivery Story

The Desk. A persona gets the standing office the exploration designed: a folder outside the Mirror
home, recorded in the Core, born with its setup, where its turns run and its own record lives, with a
briefing in the Core that says how the desk works and is read only there.

## Pull

The Navigator pulled DS-002 on 2026-12-21 ("puxe a DS-002 e planeje em detalhes"), the same day
DS-001's Part 2 was validated and the Core branch `rs012-persona-conversations` merged into the Core's
`main` without a release. The order of the CV puts DS-002 next: it needs DS-001, and DS-004 needs the
journal it makes. By the Navigator's release strategy of 2026-12-21, its Core changes (C5, C6) join
C1 to C4 on the Core's `main`, unreleased, and go out in the one release after C10.

## Objective

In the dev app on the dev pin, bound to a rehearsal home, a persona with no desk opens on Start and set
up. The person sees where the desk will be and why, and its language; one press makes the desk outside
the home, records it in the Core, gives it its starting files and the app's sections of its briefing,
and places the setup message. Sent, the agent fills the desk and writes the briefing's own parts. Every
later turn of that persona runs at its desk with its briefing delivered, and nowhere else does the
briefing appear.

## Child Work Packages

- [CV-015.DS-002.TS-1](cv-015-ds-002-ts-1-the-core-keeps-a-desk-and-its-briefing/index.md) (Core)
- [CV-015.DS-002.TS-2](cv-015-ds-002-ts-2-the-dev-pin-follows-the-cores-desk-branch/index.md)
- [CV-015.DS-002.TS-3](cv-015-ds-002-ts-3-the-desks-ground/index.md)
- [CV-015.DS-002.TS-4](cv-015-ds-002-ts-4-the-desks-briefing/index.md)
- [CV-015.DS-002.TS-5](cv-015-ds-002-ts-5-the-desks-setup-message/index.md)
- [CV-015.DS-002.TS-6](cv-015-ds-002-ts-6-the-journey-turn-stays-as-it-is/index.md)
- [CV-015.DS-002.US-1](cv-015-ds-002-us-1-start-and-set-up-a-personas-desk/index.md)
- [CV-015.DS-002.US-2](cv-015-ds-002-us-2-set-the-desk-up-again-and-keep-it-when-the-persona-goes/index.md)

## Prepare

**What exists today, read from the code on 2026-12-21 (not run).** In the worktree
`~/.cache/nautilus-cv015` at `d9000361` and the Core's `main` at `074072bb`.

- **DS-001's desk is a bare folder inside the home.** `src-tauri/src/persona_desk.rs` makes
  `<home>/personas/<id>/` (`DESKS_FOLDER`, `ensure_desk`) when a persona's conversation is provisioned
  (`prepare_conversation_subject`, `main.rs:2028`) and when a turn is about to run
  (`resolved_journey_workspace`, `main.rs:8631`, through `desk_workspace`). The module's own comment
  says where desks finally live is DS-002's. That code is scaffolding of the skeleton and leaves in
  TS-3.
- **The Journey's ground is the pattern for the desk's.** `journey_workspace::plan_journey_ground`
  plans a new Journey's folder without writing: inside the folder the other root Journeys share
  (`SharedRoot`), else `~/Mirror Journeys` (`DefaultRoot`); it refuses links, names what is at the path
  (`GroundExisting`), and `usable_project_path` refuses the Mirror home and anything inside it.
  `journey_ground.rs` makes the folder, lets the Core register it, writes the starting files without
  overwriting and removes only an empty folder it made when the Core refuses. The form shows it through
  `JourneyGroundField.tsx` ("Create a folder for me" or "Use an existing folder").
- **The Journey briefing's fixed sections are the pattern for the desk's.**
  `src/domain/journeyWorkingAgreement.ts` composes Language and Working Agreement in English and
  Brazilian Portuguese, places them with `withFixedSections` (replaced where they are, every other line
  kept, line endings kept) and writes them from a fresh read with its `updatedAt`
  (`writeFixedSectionsWith`). The Journey's write goes through the embedded `mirror identity set`
  command (`journey_briefing.rs`), because the host library has no identity write.
- **The setup message is CR375's.** `src/domain/journeyOpeningMessage.ts`: one message for every case,
  idempotent by inspection (read and compare first, leave what meets it, add what is missing, change
  only what differs, move and delete nothing, change nothing when nothing is missing); placed only into
  an empty composer (`placeOpeningOver`), never sent by the app.
- **The persona's place** (DS-001.US-1) has two views, Conversation and Prompt
  (`PersonaPlaceHeader.tsx`); the Personas tab's row has a menu with Delete (CR223, a ⋯ then,
  `PersonaSidebarSection.tsx`), and deletion shows the Core's preview (`PersonaDeletionDialog.tsx`).
- **The Core.** A persona is one `identity` row (`layer = 'persona'`); `content` is its prompt and its
  metadata the rest; `updatePersona` writes name, prompt, description and keywords and keeps every
  other metadata key (`ts/src/persona/personaCalls.ts`). `identity set <layer> <key>` accepts any layer
  and guards only `journey` and `persona` keys (`identityKey.ts`). `loadMirrorContext`
  (`ts/src/mirror/context.ts`) adds `persona/<id>` and `journey/<id>` sections; on a held persona's turn
  (CR237) no Journey layer is loaded, and the doorman's delta re-delivers a persona's prompt only when
  new or revised, by fingerprint under `doorman_personas`. `deletePersona` deletes the row and its
  machinery behind a named backup, keeps history, and is checked against an inventory
  (`personaDeletion.ts`).
- **The production home, read only** (`immutable=1`, nothing written; `front-door.log` unchanged at
  14:25:56): 29 personas, 3 of them with a legacy metadata `briefing` that nothing reads (the Core's own
  comment says so); the identity layers are `ego`, `journey`, `journey_path`, `organization`,
  `persona`, `scene_orientation`, `self`, `shadow`, `user`. No `persona_briefing` layer and no
  `desk_path` key exist.

**Numbers.** Baselines are taken at the first step of implementation, in a clean environment with a
throwaway `HOME`, before any change; DS-001's last counts on the dev pin (vitest 4,477 passed and 11
skipped in 507 files; cargo 751 passed and 21 ignored; 13 real-host tests) are the reference, not a
promise.

**Risks.**

- **`~/Mirror Personas` belongs to the machine's user, not to a home.** A dev app that accepts the
  default proposal makes a real folder there, the leak this machine has watched for since 2026-11-06.
  Held by the proposal being always shown and editable, by the Core recording the path per home (so
  production never learns a rehearsal desk), and by the validation route choosing a test folder and
  checking afterwards that `~/Mirror Personas` was not created.
- **A desk outside the home is not in the home's backup**, as a Journey's folder is not. The dossier
  of a personal persona (health, finances) then lives in a plain folder. Said on the manual page (D9),
  not changed here.
- **Two writes make one setup**: the desk (Rust: folder, record, files) and the briefing's sections
  (the frontend's composer, then the Core). A failure between them leaves a desk recorded without its
  sections; the surface says so and Set up again finishes it, because every step is idempotent.
- **The briefing makes a persona's full turn longer.** Delivered once per full load and again only
  when revised, as the persona's prompt is; measured in US-1 by the length of a full context, not
  optimized.
- **The Core's write seam.** `setPersonaDesk` and `writePersonaBriefing` write through
  `openLiveWriteDatabase`, which CR233 (driver: Mantenedor C) reshaped. The notice to that driver about
  CR236, unsent since the mail tool failed, should also name these two calls.
- **The real host cannot show a context without a key.** DS-001's real-host tests stop at
  `MirrorContextRejectedError("no_key")`; that the briefing reaches only its persona's turn is proven
  by the Core's own tests (stub providers) and seen by the Navigator in the dev app, not by an app
  real-host test.
- **Registry consumers.** A persona key must not reach a Journey-registry consumer. The device-kept
  language map is one (`sanitizeJourneyLanguageById` would drop a persona key), so D7 keeps no
  language on the device.
- **Windows.** Paths are joined with `Path`, and `~/Mirror Personas` has a space, as
  `~/Mirror Journeys` does. The branch is not pushed during the story, so Windows is first exercised
  when the Navigator says to push.

## Decisions to Confirm Before Implementation

1. **D1, the briefing is an identity layer of its own.** `persona_briefing`, keyed by the persona's
   id, beside the persona row, as `journey_path` sits beside `journey`. Read by `readPersonaBriefing`
   (`{ persona, content, updatedAt }`, empty content and null `updatedAt` when none) and written whole
   by `writePersonaBriefing` (`{ persona, content, expectedUpdatedAt }`, refusing an unknown persona,
   empty content and a stale read). The terminal's `mirror identity get` and `set persona_briefing
   <id>` work as for any layer, and `set` refuses an id no persona has, so no orphan row can be made.
   Delivered only on a turn that holds that persona (full: right after its prompt; delta: when new or
   revised, by fingerprint as the prompt is), never on a Journey turn and never for a persona the
   doorman routes inside a Journey. Deleted with the persona and counted in the deletion's preview. The
   legacy metadata `briefing` of older homes is neither read nor migrated. Set aside: the metadata key
   (the legacy key's name collides), and a briefing file at the desk read by the app (refused in the
   exploration: the briefing lives in the Core). Proposed: yes.
2. **D2, the desk's path is recorded per persona, with no default in the Core.** A metadata key
   `desk_path` on the persona row, set by a new call `setPersonaDesk` (`{ persona, deskPath,
   expectedUpdatedAt }`) and answered by `readPersona` as `deskPath` (null when none). The Core checks
   an absolute path to an existing folder, not the Mirror home or inside it, and not the desk of
   another persona of the same home; `updatePersona` keeps the key as it keeps every key it does not
   write. The CV's C6 line says "with a home-relative default"; this plan reads the exploration's own
   reconciliation ("a home-relative default, a recorded path where it differs") as a proposal the app
   makes per home (D3) and the Core only records, because a default computed in the Core would put
   desks inside the home or name a machine-wide folder the Core cannot tell apart between homes.
   Accepting D2 rewrites C6 as "a desk path per persona, recorded by a call". Proposed: yes.
3. **D3, where a desk goes** (confirmed unchanged on 2026-12-22: a default root per Mirror, if wanted, is for CR369 and CR370). The app proposes `<root>/<persona-id>`, where the root is the folder the
   home's recorded desks share (`SharedRoot`) or else `~/Mirror Personas` (`DefaultRoot`), the rule
   `plan_journey_ground` uses for root Journeys. The person sees the folder, the rule and what is there
   now, and can choose another, as the New Journey form allows. Refused: the Mirror home and anything
   inside it, a link at the folder or its parent, a file where the folder should be. An existing folder
   with files is accepted and said so; nothing in it is overwritten. DS-001's desk inside the home
   leaves the code; a rehearsal home's old `personas/` folder is left on disk. Proposed: yes.
4. **D4, setup comes before the first turn, for every persona.** A persona with no recorded desk opens
   on its setup surface instead of the composer: there is no "start without a desk", because the desk
   is where the turn runs. A persona created with ＋ (CR222) takes the same path the first time it is
   opened; the create form does not change. A persona whose recorded folder is gone opens on the same
   surface, proposing the recorded path again. Set aside: making the desk in the create form (two
   places to set up a desk instead of one). Proposed: yes.
5. **D5, the starting files.** The app writes `agreements.md`, `journal.md` (its first dated line
   says the desk was set up), `dossier.md` and an empty `work/`, in the desk's language, each only when
   absent. No readme (the prompt and the briefing say who the Role is and how the desk works), no
   `decisions.md`, no canvas and no icon (a persona has its image or medal). Texts in the appendix.
   Proposed: yes.
6. **D6, the briefing's sections.** The app owns two, with the Journey's headings so the same tooling
   finds them: `## Language` and `## Working Agreement`, with a desk's text (appendix). The agent
   writes three: `## Description` (prose: what the Role does for the person and how the desk serves
   it, without repeating the prompt), `## Desk` (the main paths of the desk) and `## Trails`. No Stage
   and no Current focus: a desk has no arc. Proposed: yes, with the appendix's words as the Navigator
   corrects them.
7. **D7, the desk's language.** Chosen on the setup surface from the Journey form's list, defaulting
   to the default for new Journeys; Set up again reads it from the briefing's own `## Language`
   section, as CR375 does for a Journey. Nothing is kept on the device, so no Journey-registry consumer
   sees a persona key. Proposed: yes.
8. **D8, where Set up again lives.** In the persona row's menu in the Personas tab, opened by right-clicking the row (amended 2026-12-22, after the Navigator found the ⋯ hidden; the ⋯ is gone), beside Delete.
   Like CR375's, it rewrites the app's sections in the current version, then places the message only
   into an empty composer and says why when it cannot. DS-004's Settings view will carry it too.
   Proposed: yes.
9. **D9, the manual.** No page of `docs/manual/` covers personas. US-1 writes
   `docs/manual/guide/personas.md` with its Portuguese pair, covering talking with a persona (DS-001)
   and its desk (this story): what Start and set up makes, where, that the desk is a plain folder not
   in the home's backup, and that deleting a persona keeps it. It lives on the CV branch and reaches
   `main` with the CV. Proposed: yes.
10. **D10, the Core's delivery.** A new Refinement Story in the Core, proposed RS013 "Persona Desks for
    the Host", with two Change Requests (C5, C6), numbered by the Core when captured (its next free
    number is CR238). Built on a short branch cut from the Core's `main` at `074072bb`, test first, with
    the Core's gates in a clean environment; merged with `--no-ff` when the Navigator closes it, not
    released, not pushed. `DESKTOP_API_VERSION` stays 1: names are added, none changes meaning. The
    request is [core-request-c5-c6.md](core-request-c5-c6.md). Proposed: yes.
11. **D11, the branch.** A new branch `cv-015-ds-002-the-desk`, cut in the same worktree from the
    DS-001 branch's head (`d9000361`), so the build folder is shared and DS-001's branch stays as
    validated. Set aside: a second worktree (a second Rust build folder) and continuing on the DS-001
    branch (its name would lie). Proposed: yes.

## Scope

- **TS-1 (Core, C5 and C6)** builds D1 and D2 in the Core, with its own tests: the two briefing calls,
  the guard on `identity set persona_briefing`, the delivery on a held persona's full and delta turns
  only, `setPersonaDesk` and `readPersona`'s `deskPath`, and the deletion inventory with both. Every
  existing persona, conversation, doorman and deletion suite passes unchanged.
- **TS-2** repins the worktree to TS-1's branch commit through `scripts/mirror_host_pin.mjs`, the dev
  pin shape TS-7 of DS-001 made (`branch`, tarball named by commit, refused on the release path), and
  runs every suite and DS-001's real-host tests on it.
- **TS-3** adds the desk's ground in Rust, in `persona_desk.rs`: `plan_persona_desk` (D3, without
  writing), `set_up_persona_desk` (make, record through `setPersonaDesk`, starting files in the chosen
  language, remove only an empty folder it made when the Core refuses), and the turn's folder read from
  `readPersona`'s `deskPath`, checked by the rules a Journey's registered folder meets, refused in plain
  words when missing; provisioning no longer makes a desk. `DESKS_FOLDER` and `ensure_desk` are
  deleted, with a source guard.
- **TS-4** adds `src/domain/personaDeskAgreement.ts` (the two sections, English and Brazilian
  Portuguese, words held by a test), extracts the section placement `withFixedSections` already does
  into one function both briefings use (the Journey's tests guard the refactor), and adds the Rust
  commands `read_persona_briefing` and `write_persona_briefing` over the Core's calls, checked twice
  like the Journey's write (before: the same `updatedAt`; after: the text kept).
- **TS-5** adds `src/domain/personaDeskOpeningMessage.ts`, the setup message (appendix), pure, in
  English and Brazilian Portuguese, under 400 words in each.
- **TS-6** writes, before the persona desk code, the tests that pin today's Journey turn (folder,
  context request, envelope) and, after, the fences: a Journey turn and a routed persona get no desk
  folder and no briefing (Core tests and source guards), a persona with no desk runs no turn and makes
  nothing, and the setup surface's code never hands a persona key to a Journey-registry consumer.
- **US-1** draws the setup surface in the persona's place (heading, the ground field reused from
  `JourneyGroundField.tsx`, the language select, Start and set up, the step while it works, the
  failure's sentence), places the message, opens the conversation at the desk afterwards, and writes
  the manual page. English copy, light themes through `--ui-text` and `--ui-muted`, macOS 12 floor,
  tests with `renderToStaticMarkup`.
- **US-2** adds Set up again to the persona row's context menu (D8) and the desk's line to the deletion
  dialog ("Its desk at <path> stays on disk."), and proves the idempotence probe and the deletion with
  a real-host test.

## Non-Goals

- The panorama, the persona recorded per turn and memory tagging (DS-003); the Journal, Prompt and
  Settings views and the place's drawing (DS-004); specific conversations and carrying a thread into a
  Journey (DS-005).
- Moving a desk once recorded, or noticing that its folder moved. Choosing another folder at setup is
  in; moving later is not.
- Desks inside the Mirror home for new users, and `~/Mirror Journeys` inside it (first-run work, set
  aside in the exploration).
- Migrating the legacy metadata `briefing` of older homes.
- A desk for a persona the doorman routes inside a Journey: that persona keeps its prompt only.
- Where an act through the person's MCP tools belongs (open in the CV): the desk's agreement does not
  decide it.
- Any release, tag, push, version bump or merge into the app's `main`.

## Acceptance Behavior

```text
Given the dev app on the dev pin, bound to a rehearsal home whose Coach has no desk
When the Navigator opens the Coach from the Personas tab
Then its place shows Start and set up instead of the composer,
  with the planned folder ~/Mirror Personas/coach, the rule that chose it, what is there now,
  and the language select

Given the Navigator chooses a test folder outside the home and Portuguese
When they press Start and set up
Then the folder exists with agreements.md, journal.md, dossier.md and work/ in Portuguese,
  the Core records it as the Coach's desk,
  the Coach's briefing holds the Language and Working Agreement sections,
  and the composer holds the setup message, sent by nobody

Given the message is sent
When the turn settles
Then the briefing holds a Description, a Desk and a Trails section beside the app's two,
  the starting files are filled, nothing was moved or deleted,
  and the turn ran at the desk

Given the next turn asks the Coach where it keeps what the two of them agreed
When it answers
Then the answer names agreements.md at its desk, because its briefing was delivered

Given the Strategist, with no desk, opened afterwards
When its setup surface shows
Then it proposes <test folder>/strategist, by the shared root rule

Given a Journey in the same app
When its conversation turns
Then its folder, envelope and context are those of today, and no persona briefing is in it

Given Set up again on the Coach, and the message sent
When the turn settles
Then the agent says nothing is missing and changes nothing

Given a test persona with a desk
When the Navigator deletes it
Then the dialog says its desk stays, the folder is still on disk,
  and the briefing is gone from the Core
```

## Implementation Contract

- **Test first, one story at a time:** TS-6's pinning tests first; then TS-3, TS-4 and TS-5 (pure,
  against the calls the request names, green on fakes); TS-2 when TS-1's commit exists, then the
  real-host tests; TS-6's fences; US-1; US-2. Each story starts with its failing test and lands in its
  own commit (`CV-015.DS-002.TS-3: ...`) saying why it exists.
- **Where the work lives.** App code on the branch `cv-015-ds-002-the-desk` in the worktree
  `~/.cache/nautilus-cv015` (D11). Core code on its short branch in the Core's own worktree, under the
  authorization given in `mirror-core`. The shared checkout stays on `main` and takes only
  documentation records, staged by path.
- **Suites** in a clean environment with a throwaway `HOME`, detached from this shell's `MIRROR_*`
  variables; cargo with `CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target`; cargo and vitest never in
  parallel; real-host tests with `MIRROR_HOST_RUNTIME` on the dev pin's runtime. After any roadmap
  edit, `npm run -s roadmap:check`.
- **No production home, no `~/.mirror-minds` path, no real Journey's folder and no `~/Mirror
  Personas` is touched by any test or run.** Tests make desks under their own temporary folders.
- **Nothing outside the children is absorbed.** A finding is recorded and brought to the Navigator.
- **The records follow the code:** story statuses, the DS and CV rows and the canvas move in the same
  turn as the stories, on `main`, by path.

## Validation Route

The agent runs the suites after each story and records them in [the test guide](test-guide.md). The
Navigator validates once, at the end, in the dev app opened from the worktree, bound to the rehearsal
home `~/Mirror Homes/cv015-personas-p2` (the previous binding kept beside and restored afterwards), with
desks in a test folder such as `~/Mirror Homes/cv015-desks`. The turn that asks for validation gives
the exact command. The steps, with pass and fail conditions, are in the test guide.

## Stop Conditions

Stop and ask the Navigator if: the baseline suites are not green before any change; the dev app is
found bound to the production home; any step would write outside the rehearsal home, the test folders
or the worktree; the Core's answer to the request differs from D1 or D2 in a way the app would have to
follow; the briefing cannot be delivered without touching the routed persona's path; or the scope no
longer fits what is found.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval confirms D1 to D11 as
proposed (or as corrected) and the appendix's words, and authorizes local implementation and local
commits of the app's seven stories (TS-2 to TS-6, US-1, US-2), nothing else. The Core's TS-1 needs its
own authorization in `mirror-core`. Pushing, any release, any merge into either `main` and closing
stories `done` remain the Navigator's explicit words.

---

## Appendix: the Words for Approval

These are the texts the app will write and place, held by TS-4's, TS-3's and TS-5's tests: a change
here is a change there. `<Name>` is the persona's name as the Core gives it (its id when it has none),
`<id>` its id, `<desk>` the desk's absolute path, `<date>` the day of the setup.

### The Language section

English:

```text
## Language

This desk's language is <language name> (`<code>`). Write in it: replies, the written parts of this briefing, and the files at this desk. Folder names, file names and the headings of this briefing stay as they are.
```

Brazilian Portuguese:

```text
## Language

O idioma desta mesa é português do Brasil (`pt-BR`). Escreva nele: as respostas, as partes escritas deste briefing e os arquivos desta mesa. Os nomes de pastas e de arquivos e os títulos das seções deste briefing ficam como estão.
```

### The Working Agreement section

English:

```text
## Working Agreement

The app keeps this section as it is. How we work changes in `agreements.md`, not here.

**This desk.** This folder is the desk of <Name>: the standing office of a Role the Mirror exercises for the person across their Journeys. A desk has no arc, no stages and no end. Everything you can see from it is your territory of work.

**Where things are kept.** This briefing is the index; the files are the content.

- `agreements.md`: how the person and this Role work together, each agreement with its date and reason.
- `journal.md`: this Role's own record, in its voice, dated; each passage says where it happened, at this desk or in a Journey, and where its trace went.
- `dossier.md`: what this Role knows of the person's territory in its domain, kept current rather than dated, each item saying where it came from.
- `work/`: what this Role produces.

**Whose work it is.** A project's work belongs to its Journey; the Role's work stays at this desk. When the conversation turns into a project's work, say which Journey it belongs to and suggest continuing there. When a subject belongs to no Journey, propose creating one or ask where it belongs. Decisions belong to the project where they apply: they are recorded there, and the journal points to them.

**Working terms.** Defaults the person can change:

- After changing files, say what changed.
- Ask before deleting or moving anything.
- Say when unsure.
- Follow this desk's language.
- End a turn by recommending the next command the person can give.

**End-of-turn review.** Before ending a turn, ask whether something durable happened. A passage worth telling goes into `journal.md` with its date; what changed in the Role's picture of the territory updates `dossier.md`; what the Role made goes into `work/` and is named in the `## Desk` section of this briefing if it is a main path. Say so in one line. If nothing durable happened, touch nothing.

**Learning.** When the person corrects how you work, record it in `agreements.md` with the date and the reason, and follow it from then on.

**Precedence.** At this desk, this section and `agreements.md` come before the general guidance of the person's Mirror identity. Safety and runtime constraints come before both. The persona's prompt says who the Role is everywhere; this briefing says how its desk works and is read only here.

**This briefing.** Read it with `mirror identity get persona_briefing <id>`. Write it whole with `mirror identity set persona_briefing <id> --file <file>`, keeping the Language and Working Agreement sections exactly as they are. Never write to the Mirror database directly.
```

Brazilian Portuguese:

```text
## Working Agreement

O app mantém esta seção como está. O jeito de trabalhar muda em `agreements.md`, não aqui.

**Esta mesa.** Esta pasta é a mesa de <Name>: o escritório permanente de um papel que o Mirror exerce para a pessoa através das suas Journeys. Uma mesa não tem arco, nem etapas, nem fim. Tudo o que você enxerga a partir dela é o seu território de trabalho.

**Onde as coisas ficam.** Este briefing é o índice; os arquivos são o conteúdo.

- `agreements.md`: como a pessoa e este papel trabalham juntos, cada acordo com a sua data e o seu motivo.
- `journal.md`: o registro próprio deste papel, na sua voz, com data; cada passagem diz onde aconteceu, nesta mesa ou numa Journey, e para onde foi o seu rastro.
- `dossier.md`: o que este papel sabe do território da pessoa no seu domínio, mantido atual em vez de datado, cada item dizendo de onde veio.
- `work/`: o que este papel produz.

**De quem é o trabalho.** O trabalho de um projeto pertence à sua Journey; o trabalho do papel fica nesta mesa. Quando a conversa virar trabalho de um projeto, diga a que Journey ele pertence e sugira continuar lá. Quando um assunto não pertencer a nenhuma Journey, proponha criar uma ou pergunte onde ele cabe. Decisões pertencem ao projeto onde valem: são registradas lá, e o diário aponta para elas.

**Termos de trabalho.** Padrões que a pessoa pode mudar:

- Depois de mudar arquivos, diga o que mudou.
- Pergunte antes de apagar ou mover qualquer coisa.
- Diga quando não tiver certeza.
- Siga o idioma desta mesa.
- Termine o turno recomendando o próximo comando que a pessoa pode dar.

**Revisão de fim de turno.** Antes de terminar um turno, veja se algo durável aconteceu. Uma passagem que valha contar vai para `journal.md` com a sua data; o que mudou no retrato que o papel tem do território atualiza `dossier.md`; o que o papel produziu vai para `work/` e é nomeado na seção `## Desk` deste briefing se for um caminho principal. Diga isso numa linha. Se nada durável aconteceu, não toque em nada.

**Aprendizado.** Quando a pessoa corrigir o seu jeito de trabalhar, registre a correção em `agreements.md` com a data e o motivo, e siga-a dali em diante.

**Precedência.** Nesta mesa, esta seção e `agreements.md` vêm antes das orientações gerais da identidade Mirror da pessoa. As restrições de segurança e de execução vêm antes de ambas. O prompt da persona diz quem o papel é em todo lugar; este briefing diz como a sua mesa funciona e só é lido aqui.

**Este briefing.** Leia-o com `mirror identity get persona_briefing <id>`. Escreva-o inteiro com `mirror identity set persona_briefing <id> --file <arquivo>`, mantendo as seções Language e Working Agreement exatamente como estão. Nunca escreva diretamente no banco de dados do Mirror.
```

### The starting files

English:

| File | Text |
|------|------|
| `agreements.md` | `# Agreements` then a blank line and `One line for each standing agreement between the person and this Role: the agreement, the date it was made and why.` |
| `journal.md` | `# Journal` then a blank line and `- <date>: The desk was set up.` |
| `dossier.md` | `# Dossier` then a blank line and `What this Role knows of the person's territory in its domain, kept current. Each item says where it came from.` |
| `work/` | an empty folder |

Brazilian Portuguese:

| File | Text |
|------|------|
| `agreements.md` | `# Acordos` then a blank line and `Uma linha para cada acordo vigente entre a pessoa e este papel: o acordo, a data em que foi feito e por quê.` |
| `journal.md` | `# Diário` then a blank line and `- <date>: A mesa foi montada.` |
| `dossier.md` | `# Dossiê` then a blank line and `O que este papel sabe do território da pessoa no seu domínio, mantido atual. Cada item diz de onde veio.` |
| `work/` | an empty folder |

### The setup message

English:

```text
Let's set up the desk of <Name>. Its folder is `<desk>`. This message can be sent more than once: before changing anything, read the briefing with `mirror identity get persona_briefing <id>`, list the desk two levels deep, and compare them with each point below: leave what already meets it, add what is missing, and change only what differs, keeping my own words. Move, rename and delete nothing. If everything already meets it, change nothing and say so. The briefing is written whole, as its Working Agreement says, keeping every section you did not write: a `## Description` of one or two paragraphs of prose, with no lists or headings, saying what this Role does for me and how its desk serves it, without repeating its prompt; a `## Desk` section with the main paths of the desk, what each holds and what it is for; and a `## Trails` section with the findings and documents that guide future requests, each with the path where it is kept. `agreements.md` holds the agreements we already have, each with its date and reason, and only its opening line when there are none. `journal.md` begins with the day the desk was set up. `dossier.md` holds a first picture of my territory in this Role's domain, from what you know of me through the Mirror, each item saying where it came from, and names what is still unknown instead of guessing it. `work/` exists. This desk's language is <language name> (`<code>`): write in it and reply in it from now on. End this turn as the Working Agreement says: tell me what changed and what was already in place, and recommend the next command I can give.
```

Brazilian Portuguese:

```text
Vamos montar a mesa de <Name>. A pasta dela é `<desk>`. Esta mensagem pode ser enviada mais de uma vez: antes de mudar qualquer coisa, leia o briefing com `mirror identity get persona_briefing <id>`, liste a mesa até dois níveis e compare com cada ponto abaixo: deixe o que já o atende, acrescente o que falta e mude só o que difere, mantendo as minhas palavras. Não mova, renomeie nem apague nada. Se tudo já atender, não mude nada e diga isso. O briefing está escrito inteiro, como diz o Working Agreement dele, mantendo toda seção que você não escreveu: uma `## Description` com um ou dois parágrafos de prosa, sem listas nem subtítulos, dizendo o que este papel faz por mim e como a mesa o serve, sem repetir o prompt dele; uma seção `## Desk` com os principais caminhos da mesa, o que cada um guarda e para que serve; e uma seção `## Trails` com as descobertas e os documentos que orientam pedidos futuros, cada um com o caminho onde está guardado. `agreements.md` guarda os acordos que já temos, cada um com a sua data e o seu motivo, e só a sua linha de abertura quando não houver nenhum. `journal.md` começa pelo dia em que a mesa foi montada. `dossier.md` guarda um primeiro retrato do meu território no domínio deste papel, a partir do que você sabe de mim pelo Mirror, cada item dizendo de onde veio, e nomeia o que ainda não se sabe em vez de adivinhar. `work/` existe. O idioma desta mesa é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele. Termine este turno como diz o Working Agreement: diga o que mudou e o que já estava no lugar, e recomende o próximo comando que eu posso dar.
```

### The surface's words

| Where | English copy |
|-------|--------------|
| Heading of the setup surface | `Set up <Name>'s desk` |
| Line under it | `A desk is the folder where <Name> works with you: its agreements, its journal, its dossier and its work. It is made once; Set up again brings it up to date.` |
| Ground field legend and choices | `Folder` · `Create a folder for me` · `Use an existing folder` (the Journey form's) |
| Rule lines | `Beside the other desks of this Mirror.` · `In ~/Mirror Personas, where desks go when this Mirror has none yet.` |
| Button | `Start and set up` |
| Step while it works | `Setting up the desk…` |
| A desk made without its briefing sections | `The desk was made, but its briefing could not be written: <reason>. Set up again finishes it.` |
| Menu item | `Set up desk again` |
| Deletion dialog line | `Its desk at <desk> stays on disk.` |
| A turn whose desk is gone | `<Name>'s desk at <desk> is not there, so this turn did not run. Set up the desk again to make it.` |

_Approval and lifecycle state are tracked by the Builder runtime, not duplicated in this plan._

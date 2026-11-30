[< Story](index.md)

# Delivery Story Plan - CV-017.DS-002

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-11-30 ("aprovo o plano. Implemente."). The five child stories are traceable work packages of this one plan; the Navigator validates at the end, not after each one.

## Delivery Story

The Briefing and Its Working Agreement

## Pull

The Navigator pulled DS-002 on 2026-11-30, after DS-001 was closed and integrated into `main`. It is the
story every later one leans on: DS-004's starting message asks the agent to complete the briefing this
story defines, and DS-006 brings existing Journeys under the agreement this story writes. The Navigator
confirmed the scope (the five children), chose `delivery_story` as the flow unit, and said that the
agent may run the `mirror` command the app embeds.

## Objective

A new Journey's briefing carries the app's working agreement and language section unchanged beside the parts the agent writes, both written through the embedded Core's mirror identity set, and the briefing panel says whether it is whole without asking for approval

## Child Work Packages

- CV-017.DS-002.TS-1
- CV-017.DS-002.TS-2
- CV-017.DS-002.TS-3
- CV-017.DS-002.US-1
- CV-017.DS-002.TS-4

## Prepare

**What exists today, read from the code on 2026-11-30, with what was run marked as run.**

- The app embeds `mirror-mind` 0.44.2 whole, with its own Node, under
  `.mirror-host/bundle/<platform>/` (`scripts/mirror_host_pin.mjs`, `BUNDLE_ENTRIES`). The package
  ships `bin/mirror.js`. Its `package.json` exports only `./desktop`, which has no identity write; the
  command does. **Run:** with the bundle's Node, a clean environment and the three variables the app
  gives the agent (`MIRROR_HOME`, `MIRROR_USER`, `DB_PATH`), `identity set journey <slug> --file` on a
  copy of a throwaway home answered `✓ updated` and `identity get` returned the new text.
- `identity set` reads its content from `--file`, `--content` or standard input, refuses empty
  content, and writes through the Core's live-write seam: every write first snapshots the whole
  database with `VACUUM INTO` into `backups/frontdoor-pre-write-backup.db`, a fixed file that undoes the
  last write only (`ts/src/frontDoor/liveBackup.ts`). It takes no expected version, unlike
  `updateJourney`. **Run:** on a copy of a 120 MB home, three writes took 3.31 s, 1.89 s and 2.05 s,
  and one read took 0.72 s; the copy was deleted.
- A missing database is bootstrapped by the command (`ensureDatabaseReadyForCli`), and a database at an
  older migration is migrated by it. So the command must only ever be pointed at the bound, marked
  home, and an installed `mirror` newer than the app's can move a home past the Core the app embeds.
- The Core's new Journey text is `# name`, `**Status:** active`, `**Stage:** Starting`,
  `## Description` and `## Current focus` (`newJourneyContent`). `updateJourney` replaces only the body
  of `## Description` (or `## Descrição`) up to the next `## ` heading, so sections added after it
  survive the edit form.
- The briefing panel (CR263) reads the content through the host's `readJourney`, which answers `id`,
  `name`, `content` and `updatedAt` (`src-tauri/src/journey_briefing.rs`,
  `src/app/journeyBriefingStorage.ts`), and draws it in `BriefingDocument`
  (`src/app/JourneyDocumentationBrowser.tsx`) without the title, Status and Stage lines
  (`briefingBodyOf`, `src/domain/journeyBriefing.ts`).
- The create path is `createJourneyWithGround` (`src/domain/journeyGround.ts`, DS-001): prepare,
  register, settle. Nothing writes the briefing.
- The agent's commands run with the `PATH` of `RuntimeChannel::apply_to_command`
  (`src-tauri/src/runtime_channel.rs`): the Pi runtime folder, the Node folder, then the machine's own
  folders (`/usr/local/bin`, `/opt/homebrew/bin` and others). The embedded command is not there and
  the bundle has no `.bin/mirror`. On this Mac the agent reaches the separately installed `mirror`
  (0.44.1); on a machine without one it reaches none, or an old one.
- **Measured on a copy of the production database (read only, deleted):** 66 Journey briefings,
  median 1,573 characters, 90th percentile 13,551, largest 25,789; 8 are above 12,000. This Journey's
  is about 9,000.

**Numbers.** The suite baselines are taken at the first step of implementation, in a clean
environment, before any file changes. The last counts seen were 403 files, 3416 passed and 4 skipped
for the frontend, 642 passed and 13 ignored for cargo, and a native command census of 135.

**Risks.**

- **The briefing is what every turn receives.** A wrong write changes how the agent works in that
  Journey from the next turn on. Mitigation: the app writes only at creation, only the two sections it
  owns, reads back what it wrote, and refuses when the briefing changed since it was read.
- **Read-then-write is not a lock.** The app compares `updatedAt` just before the write, but the Core
  offers no conditional write, so a write that lands between the comparison and the command is lost.
  At creation no turn runs in the new Journey, so the window is narrow; it is named, not closed.
- **Each write copies the whole database** (about 2 to 3 s on a home of 120 MB). The create dialog
  must say it is writing the briefing, and the write must not hold the Mirror host, which serves
  every turn's context.
- **Changing which `mirror` the agent runs changes the Navigator's own turns in the app**: from the
  installed command to the embedded one. See Decision 3.
- **Windows.** The launcher must work from the shell Pi uses there and with paths that hold spaces or
  accents. CI runs the Rust tests on Windows on every push; a turn on Windows is not part of the
  Navigator's route unless a Windows machine is at hand.
- **TS-4 spends model tokens** on the Navigator's provider, and its result depends on the model.
  The model is recorded with every measured turn.

## Decisions to Confirm Before Implementation

1. **When the app writes its sections.** Proposed: when a Journey is created in the app, right after
   its folder and files, so every Journey made in the app carries the agreement from its first turn,
   with or without the setup of DS-004. The alternative is to write them only on Start and set up.
2. **The section names are fixed, whatever the Journey's language**, as the folder names are, so the
   check can find them. Proposed: `## Language` and `## Working Agreement`, owned by the app;
   `## Agentic Field` and `## Trails`, written by the agent; `## Description` and `## Current focus`
   as the Core makes them. The check also accepts `Campo Agêntico`, `Trilhas` and `Descrição`, the names
   the Navigator's briefings already use.
3. **The embedded `mirror` comes first on the agent's `PATH`**, ahead of any `mirror` installed on the
   machine, so the agent and the app use the same Core on the same home. Proposed: yes. An installed
   command stays reachable by its full path.
4. **The language before DS-003.** TS-1 takes the language as input. Until DS-003 gives the form its
   field, the app passes English (`en`). DS-002 reaches `main` only together with DS-003 and DS-004, so
   this default never ships alone.
5. **The size nudge** appears above 12,000 characters, from the measurement above, as one quiet line
   with no limit. The two fixed sections stay within 3,000 characters, held by a test.
6. **Where the validation runs.** Proposed: a new throwaway home made with `scripts/dev_ts_home.mjs`
   (for example `~/Mirror Homes/cv017-ds002`), bound to the dev app with the CR307 binding kept beside
   it and restored afterwards, its Journeys' folders under `~/nautilus-teste`. For the precedence
   case of TS-4, that home's identity gets one deliberate habit, written with `mirror identity set` on
   that home only. The Navigator chooses the model for the measured turns.

## Scope

- **TS-1** adds a pure module, `src/domain/journeyWorkingAgreement.ts`, that composes the two fixed
  sections from the Journey's slug and language, and places them in a briefing: before
  `## Current focus` when it exists, at the end otherwise, replacing sections with the same names and
  leaving every other line as it was. The text is in English and is drafted in the appendix below; a
  test holds it, so a change to it is a visible change.
- **TS-2** has three parts. A launcher for the embedded command, `mirror-host/bin/mirror` for POSIX
  shells and `mirror-host/bin/mirror.cmd` for Windows, each running the bundle's Node and
  `node_modules/mirror-mind/bin/mirror.js` relative to its own location, carried into the bundle by
  `scripts/mirror_host_pin.mjs`. The runtime channel puts that folder first on the agent's `PATH`.
  A native command, registered through `native_command_serialization.rs` (census 135 to 136), that
  writes one Journey's briefing: it takes the Journey's id, the new content and the `updatedAt` it was
  composed from, refuses with `journey_changed` when the Core's `updatedAt` differs, runs the embedded
  command for the bound marked home only, with the content on standard input, a bounded wait and
  without holding the Mirror host, then reads the briefing back and refuses a text that is not the
  one it wrote. The create path gains a fourth step after settle: read the briefing, compose with
  TS-1, write. A failure leaves the Journey created and says that the working agreement could not be
  written, and why.
- **TS-3** adds a pure check, `src/domain/journeyBriefingCheck.ts`, over the briefing the panel
  already reads: which of the six sections are present, whether the two fixed ones are exactly the
  app's text for this Journey, which language the language section names, and the size, with the
  nudge of Decision 5. It returns findings, never a verdict that asks for anything.
- **US-1** shows the findings in the Journey Briefing panel, under its title, in the panel's own
  quiet style: the sections found and missing, whether the app's sections are as written, the
  language, and the size line when it applies. Nothing in it is a button that approves or fixes.
- **TS-4** measures the agreement in real turns on a test Journey in the dev app and records them in
  its story file and the test guide: the agent writes its parts and keeps the fixed ones, the review
  touches nothing when nothing durable happened and updates the right file when something did, a
  correction is learned into `process/agreements.md`, a deliberate conflict resolves to the Journey's
  agreement, and the same holds in a turn after a delta delivery and after a compaction. The agent
  reads the files and the transcript and writes what held and what did not; nothing is tuned silently
  to make a case pass.

## Non-Goals

- Any Core change, Core release or new pin. The embedded 0.44.2 is used as it is.
- The language field, its detection and any translation (DS-003): the text stays in English here.
- The Start and set up action, the composed starting message, the notice and the level card (DS-004).
  The written parts are asked for, in validation, by a message the test guide gives.
- The canvas strip and the drawn vocabulary (DS-005). The review's canvas clauses are only text.
- Existing Journeys: no briefing of a Journey that already exists is written or changed, and the panel
  offers no action to add the app's sections to one (DS-006).
- An icon (DS-007).
- Keeping Stage and Current focus current from the review: not in the agreement.
- A release, a tag, a push or a version bump.

## Acceptance Behavior

```text
Given a Journey created in the dev app
When its briefing is read
Then it holds the Core's title, Status, Stage, Description and Current focus,
  and the Language and Working Agreement sections exactly as the app composes them for its slug,
  and nothing else was changed

Given a briefing that changed after the app read it
When the app tries to write it
Then nothing is written and the person is told the briefing changed

Given the briefing write fails after the Journey was registered
When the person reads the dialog
Then the Journey exists, and the dialog says the working agreement was not written and why

Given an agent turn in the dev app
When the agent runs `mirror --version` and `command -v mirror`
Then they name the app's embedded command and version, not a command installed on the machine

Given the agent was asked to complete the briefing
When the turn ends
Then the Agentic Field and Trails sections exist, the app's two sections are unchanged,
  and the panel's check finds the six sections and the app's text intact

Given a briefing above 12,000 characters
When the person opens the panel
Then one quiet line says it is long, and nothing asks them to approve or change it

Given the measured turns of TS-4
When they are recorded
Then each case says what held and what did not, with the model and the files that changed
```

## Implementation Contract

- **Test first, one story at a time, in this order:** TS-1, TS-2, TS-3, US-1, then TS-4 with the
  Navigator. Each story starts with the failing test that states its acceptance behavior and goes
  green before the next begins. Each is its own commit (`CV-017.DS-002.TS-1: ...`) with a body that
  says why it exists.
- **Work happens on `cv-017-journeys-ready-to-work-in`** in `~/.cache/nautilus-cv017`, after `main` is
  merged into it. The shared checkout takes only these records.
- **Rust tests** run over temporary folders and throwaway homes, in a clean environment, detached,
  with a filter while a story is built and in full at its end; paths are built one component per
  `join`. **Frontend tests** use `renderToStaticMarkup` and source assertions, CSS guards in `app.css`,
  the light themes on `--ui-text` and `--ui-muted`, and the macOS 12 floor (no lookbehind, no `.at()`,
  a plain declaration before `color-mix()`, no `:has(`). **The launcher** has a test for its text on
  each system and one that runs it against a throwaway home, and the bundle checks of
  `mirror_host_pin.mjs` cover the new entry.
- **The fixed text is one constant with its own test**, and the 3,000-character bound is a test.
- **The census** of native commands goes from 135 to 136 and the comment records it.
- **No command is ever pointed at a home other than the bound marked one**, and no test touches the
  production home or a real Journey's briefing. Measurements against production data use a copy,
  read and then deleted.
- **Nothing outside the children is absorbed.** A Core defect, a change the agreement's text needs
  after TS-4, or a finding about another story is recorded and brought to the Navigator.
- **The records follow the code:** story statuses, the DS row, the CV-017 table and the canvas move
  together, and `npm run roadmap:check` runs in a clean environment after each edit.

## Validation Route

The agent runs the suites after each story and records the results in the test guide. The Navigator
validates at the end in the dev app, bound to the throwaway home of Decision 6: create a Journey and
read its briefing in the panel; ask the agent which `mirror` it runs; send the setup message the test
guide gives and read the panel's check; then the measured turns of TS-4, each with its message,
expected observation, pass and fail conditions in [the test guide](test-guide.md). The agent reads
the files, the briefing and the transcript after each turn and records them. E2E automation is not
required: the dev app is the end-to-end route.

## Stop Conditions

Stop and ask the Navigator if: the baselines do not pass before any change; the embedded command
behaves differently from the run above (refuses, migrates, or writes elsewhere); the write would reach
any home but the bound throwaway one; Windows needs a different route than the launcher; the agent
cannot keep the fixed sections while writing its own, so the write path itself has to change; a
TS-4 case fails in a way that asks for a different agreement rather than a different text; or the
story seems to need a Core change.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval authorizes local
implementation and local commits for the five children, the throwaway home and its binding of
Decision 6, and nothing else. Validation acceptance, pushing, any release, closing `done` and the debt
decisions remain the Navigator's explicit words.

## Appendix: the Fixed Text, as Drafted

The slug and the language are the only facts the app puts in. The Navigator's edits to these words are
welcome before approval; after approval they change only with a visible change to the TS-1 test.

```markdown
## Language

This Journey's language is English (`en`). Write in it: replies, the written parts of this briefing,
and the files under `project/`, `process/` and `product/`. Folder names, file names and the headings
of this briefing stay as they are.

## Working Agreement

The app keeps this section as it is. How we work changes in `process/agreements.md`, not here.

**Where things are kept.** This briefing is the index; the files are the content.

- `project/readme.md`: what this Journey is and why. `project/history.md`: what happened, dated.
- `process/agreements.md`: how we work here, each agreement with its date and reason.
- `product/readme.md`: what the work produces. `product/decisions.md`: each decision with its date and
  reason.

**Working terms.** Defaults the person can change:

- After changing files, say what changed.
- Ask before deleting or moving anything.
- Say when unsure.
- Follow this Journey's language.
- End a turn by recommending the next command the person can give.

**End-of-turn review.** Before ending a turn, ask whether something durable happened: a decision, an
agreement, a fact about the work, a change of direction. If so, update the file it belongs to and say
so in one line. If not, touch nothing. When the work has a shape of its own and there is no
`canvas-instructions.md`, write it and a first `canvas.md`, and say so in one line; after that, redraw
`canvas.md` only when what it shows has changed.

**Learning.** When the person corrects how you work, record it in `process/agreements.md` with the date
and the reason, and follow it from then on.

**Precedence.** Inside this Journey, this section and `process/agreements.md` come before the general
guidance of the person's Mirror identity. Safety and runtime constraints come before both.

**This briefing.** Read it with `mirror identity get journey <slug>`. Write it whole with
`mirror identity set journey <slug> --file <file>`, keeping the Language and Working Agreement
sections exactly as they are. Do not use `mirror journey update` for the briefing, and never write to
the Mirror database directly.
```

---

_Approval and lifecycle state are tracked by the Builder runtime, not duplicated in this plan._

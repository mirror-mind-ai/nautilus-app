[< Roadmap](../index.md)

# CV-017 - Journeys Ready to Work In

**Status:** ✅ Done 2026-12-19, the Navigator's word: the Journey is ready to work in, and the review of an existing Journey works. DS-005 was discarded (the canvas on day one is not wanted, and will be done another way). Captured on 2026-11-28 from an accepted exploration, at the Navigator's
request to turn its design into this roadmap. DS-001 was pulled on 2026-11-29, validated and closed on
2026-11-30 and integrated into `main` as the first unit of coherence. DS-002 was pulled, planned, built,
validated and closed on 2026-11-30, its debt review deferred with five items; it is on the CV-017 branch and
enters `main` together with DS-003 and DS-004. DS-003 was pulled, planned, built, validated and closed the same day, its debt review deferred with six items; it is on the CV-017 branch too, and enters `main` together with DS-002 and DS-004. DS-004 was pulled, planned, built, validated and closed on 2026-12-01, its debt review deferred with nine items; the three went out in alpha.33 on 2026-12-01 (macOS and Windows) and reached `main` on 2026-12-01 with the merge of the release branch `release/v0.4.0-alpha.33`, with the CI of macOS and Windows green on `main`. The other three Delivery Stories are not selected.

## Outcome

A person who creates a Journey in Nautilus and presses Start and set up finds it ready to work in:
a folder of its own, the project, process and product files the app made, a briefing the agent wrote
around a working agreement the app carries, all in the Journey's language, and a canvas that shows
the Journey's state from the first day. A Journey that already existed can be brought under the same
agreement from its briefing panel, without a file being moved.

## Why (2026-11-28)

A new Journey opens today as an empty conversation in a folder the app makes on first use
(`~/Mirror Journeys/<journey>`, CR176). Nothing tells the agent what is worth keeping, where to keep
it, or how to work with this person in this Journey, so every conversation starts again from the
description. The Navigator has been configuring Journeys by hand with a long prompt written for a
maintainer working on an existing field; it cannot be handed to a person on their first day. This
capability turns that practice into a flow the app runs for anyone, with no interview and no approval
step.

The design and the reasons behind each choice are in the
[exploration handoff](../../explorations/set-up-a-new-journey-from-the-start-journey-surface/index.md).

## The Design (settled in the exploration)

| Theme | What was settled |
|-------|------------------|
| The flow | Setup is a pair, like the canvas: one gesture when nothing exists, one to review when something does. The guide lives in the app. The opening message only fills the composer; nothing is sent until the person sends it |
| Two levels | Ready to talk: a usable registered folder and a description. Complete: a briefing that passes the app's check. The icon and the canvas are invitations and hold no Journey back |
| The surface | Start and set up is the main action and Start without setting up the secondary one. A notice before the click says the agent will create and edit files in the Journey's folder. A compact level card sits in the empty conversation and goes away when the Journey is complete |
| Language | A language field on the Journey form, filled from a default the person sets in Settings, which follows the system until they choose. The app's texts are written by hand in English and Brazilian Portuguese, and are in English with the language named otherwise; no model translates them (changed on 2026-11-30 from a translation through OpenRouter, see DS-003). A Journey's language is kept in the app's preferences as a structured value; the briefing's Language section is what the app writes from it for the agent (settled when DS-003's plan was approved, 2026-11-30) |
| The folder | The mirrored path is a default, not a rule: a new Journey gets a folder named by its slug inside its parent's folder, or under `~/Mirror Journeys` at the root, and the person can choose an existing folder instead. Drift is offered for review and never repaired; an existing folder is never adopted or overwritten without asking |
| What is kept | No interview. The project, process and product triad: `project/readme.md` and `project/history.md`, `process/agreements.md`, `product/readme.md` and `product/decisions.md`, created by the app with no model. Folder names are fixed in English; contents follow the Journey's language. The briefing is the index and the files are the content |
| The briefing | Fixed parts owned by the app, as one tested text: the working agreement and the language section. Written parts by the agent: Description, Campo Agêntico, Trilhas. No approval step; a deterministic check after the fact |
| The working agreement | The app carries no philosophy of relationship, because the person's Mirror identity already does. It holds five working terms the person can change: say what changed after changing files, ask before deleting or moving anything, say when unsure, follow the Journey's language, and end a turn by recommending the next command the person can give. An end-of-turn review updates the affected file when something durable happened and touches nothing otherwise. Corrections to the agent's way of working are learned into `process/agreements.md`, with date and reason. Inside the Journey its agreements win over the generic identity; safety and runtime constraints stay above both |
| The canvas | No canvas instructions are seeded at start. On day one the app draws a strip above the canvas from the triad files. When the work has a shape of its own, the review writes `canvas-instructions.md` and the first drawing and says so in one line; afterwards it redraws only when what the canvas shows has changed. Number cards and progress bars form a small visual vocabulary the app draws |
| The icon | The agent writes only `icon.svg`; the app checks it, draws it and offers it as the Journey's image. It is its own Delivery Story and stays out of the first opening message |

## What We Know Today (read from the repository on 2026-11-28)

These are facts read in the code, not decisions.

- The New Journey form is the create mode of the Journey administration dialog in `src/app/App.tsx`
  (`submitJourneyAdministration`): name, slug, description, parent and an optional project path, sent
  as one `create_journey`.
- A Journey without a registered folder already works in `~/Mirror Journeys/<journey>`, made on first
  use (`src-tauri/src/journey_workspace.rs`, CR176). That folder is flat by Journey id. The planned
  folder of a child Journey nests inside its parent's, so the two differ for every Journey that is not
  a root.
- The embedded Core refuses a project path that is not an existing folder (`canonicalDirectory` in
  `ts/src/journey/journeyCalls.ts` of the vendored `mirror-mind` 0.44.2: `lstat` must find a directory,
  otherwise `invalid_path`). **The app has to create the folder before it registers it.**
- The Core's library entry (`lib/desktop.js` in the same package) exports `addJourney`,
  `updateJourney`, `setJourneyProjectPath`, `moveJourney`, `deleteJourney` and `readJourney`, and no
  identity write; `updateJourney` takes a name, a description and a status. The Desktop API therefore
  cannot write a briefing, nor store a language in the Journey. **Corrected on 2026-11-30:** the same
  package, which the app embeds whole (`vendor/mirror-host/mirror-mind-0.44.2.tgz`, installed under
  `.mirror-host/bundle/<platform>/node_modules/mirror-mind`), ships the `mirror` command
  (`bin/mirror.js`), and `mirror identity set journey <slug> --file <path>` writes a briefing. Run with
  the app's own Node and the variables the app gives the agent, on a copy of a throwaway home, it wrote
  the briefing and `identity get` returned the new text. The briefing needs no new Core call.
- The app stores and checks an OpenRouter key (`src-tauri/src/openrouter_key.rs`) but makes no
  completion call. Translation would have been its first; DS-003 dropped it on 2026-11-30.
- The canvas prompts are pure composers (`src/domain/journeyCanvasPrompts.ts`), the model for the
  opening and review messages: the app injects the facts it knows, the text carries only behaviour.
- The canvas is drawn by `src/app/ArtifactMarkdown.tsx` through `parseMessageBlocks`
  (`src/app/MessageContent.tsx`), whose code block keeps its fenced language. A `metrics` or `progress`
  block can therefore be drawn without HTML and still read as a code block anywhere else.
- A Journey's image accepts PNG, JPEG and WebP (`src-tauri/src/journey_appearance.rs`, CR302); there is
  no SVG route.
- Observed in this Journey's own turns, not read in code: the briefing reaches the agent with a full
  Mirror context delivery, and a delta delivery carries only what changed. Whether a working agreement
  written in the briefing stays in effect across delta turns and after a compaction is measured
  (DS-002), not assumed.

## Open Before Planning

- **The briefing's write path.** Settled on 2026-11-30, replacing the earlier plan of a new Core call.
  The app writes the briefing by running the embedded Core's `mirror identity set journey <slug> --file`
  with the app's own Node, so it needs no Core change, no Core release and no new pin. Open for the
  plan: the agent's own writes (the agent runs the `mirror` found on the machine's path today, with
  the bound home's variables, and the embedded one is not on that path, so a person without a separate
  Mirror command has none); whether to put the embedded command on the agent's path; the same route on
  Windows; and a read-then-write check so a second write does not overwrite a newer briefing.
- **When the ground is made.** Read here as: with the Journey's creation, because the Core registers
  only a folder that exists. Start without setting up then leaves the folder and its files in place and
  sends nothing. The Navigator confirms when DS-001 is planned.
- **Where the language lives.** The Core's Journey calls take no language. Proposed: the app keeps it
  in its own data, as it keeps a Journey's image (CR302), and the briefing's language section becomes
  the authority once written.
- **The root of a new root Journey** for a person whose root Journeys already live elsewhere, for
  example under a hidden folder. Proposed: follow the folder the person's other root Journeys share
  when they agree, `~/Mirror Journeys` otherwise. Nothing migrates.
- **A child folder inside a Git repository** shows as untracked in the parent's status. Named and
  measured in DS-001, not solved there.
- **Language detection** on WebKit 15 (macOS 12) and WebView2. A WKWebView on macOS 26 reads the
  system's language (measured on 2026-11-30); the other two are not measured.
- **The counting convention of the strip.** Proposed: one heading per decision, agreement or history
  entry.
- **Whether the five working terms are the right few**, and whether the agent keeps the end-of-turn
  review and the precedence of agreements over identity. Both are measured with real turns
  (DS-002.TS-4).
- **The canvas surface when `canvas.md` is absent**, beside the existing teaching action (CR112), and
  the cost of redrawing the whole canvas.
- **Emoji and glyphs** on WebKit 15 and WebView2.
- **What "complete" holds.** The exploration first listed canvas instructions and the icon in it; the
  canvas decision then moved the instructions out of day one. Read here as: the briefing passes the
  check, and the icon and the canvas remain invitations. The Navigator confirms when DS-004 is planned.
  Proposed in DS-004's plan (Decision 2): ready to talk is a registered folder the turn can use and a
  description; complete adds the six sections of the check with the app's two as written.

## Findings Outside This Capability

- A Markdown table whose header row is empty (`| | |`) is not recognized and shows raw pipes, seen in a
  mock of the canvas on 2026-11-28. It is a parser defect for its own CR in RS016, not part of this
  capability. No CR is opened yet.

## Candidate Delivery Stories

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-017.DS-001](ds-001-the-journeys-ground/index.md) | The Journey's Ground | When a Journey is created, the app plans its folder from the tree, creates it with the five starting files of the triad and registers it, with no model; the person can choose an existing folder instead, and nothing that exists is overwritten | ✅ Done |
| [CV-017.DS-002](ds-002-the-briefing-and-its-working-agreement/index.md) | The Briefing and Its Working Agreement | A new Journey's briefing carries the app's fixed parts unchanged and the agent's written parts, a deterministic check says whether it is whole, and real turns show whether the agreement holds | ✅ Done |
| [CV-017.DS-003](ds-003-the-journeys-language/index.md) | The Journey's Language | A new Journey has a language, filled from a default set in Settings, and the app's texts for it are written by hand in English and Brazilian Portuguese, in English with the language named otherwise | ✅ Done |
| [CV-017.DS-004](ds-004-start-and-set-up/index.md) | Start and Set Up | On a Journey not yet started, Start and set up fills the composer with a short message the app composed, after a notice says what will happen, and the empty conversation shows the Journey's level until it is complete | ✅ Done |
| [CV-017.DS-005](ds-005-what-the-canvas-shows-on-day-one/index.md) | What the Canvas Shows on Day One | Before the work has a shape, the app draws a strip from the Journey's own files above an undrawn canvas, and number cards and progress bars written by the agent are drawn by the app | ⚪ Discarded 2026-12-19 |
| [CV-017.DS-006](ds-006-existing-journeys-under-the-same-agreement/index.md) | Existing Journeys Under the Same Agreement | A Journey that existed before this capability can be reviewed from its briefing panel: the triad is written as a mapping onto its current files, no file is moved, and drift of its folder is offered for review | ✅ Done |
| [CV-017.DS-007](ds-007-a-journey-icon-from-an-svg/index.md) | A Journey Icon From an SVG | The agent can propose a Journey's icon as `icon.svg` in its folder, and the app checks it, draws it and offers it as the Journey's image on the person's word | ➡️ Became [CR381](../../refinement/rs036-journey-and-pi-setup-improvements/cr381-a-journey-icon-from-an-svg.md) on 2026-12-19 |

DS-001 comes first: it needs no model and no Core change, and on its own it makes a new Journey ready
to talk. DS-002 needs no Core change: the embedded Core's `mirror identity set` writes the briefing.
DS-003 can run beside DS-002. DS-004 needs DS-001 and DS-002, and takes its language and its
texts from DS-003. DS-005's visual vocabulary (US-1) needs nothing, and its strip needs
DS-001's files. DS-006 needs DS-002 and DS-004. DS-007 needs nothing and comes last.

The stories of DS-001 are written. The others are listed in their Delivery Stories and are written,
with a plan and a test guide, when the Navigator pulls each one.

## Boundaries

- Nothing here moves, renames or deletes a person's existing folder. Moving the folder of an existing
  Journey keeps its own plan and approval.
- The app never sends a message for the person: the opening and review messages only fill the
  composer.
- Core changes go through the Core's own gates, release and runtime update. None is authorized by this
  document.
- Tests and dev runs that create folders use a throwaway home or a test folder the Navigator chooses,
  never the production home and never among the Navigator's real Journeys.
- No release, tag or publication is authorized by this document. Each is the Navigator's own word.
- Every Delivery Story is built test first.

## How the Capability Reaches `main`

Coherence is a property of what is released, so the capability does not reach `main` Delivery Story by
Delivery Story, but by the units that make sense on their own. The work lives on the branch
`cv-017-journeys-ready-to-work-in`, in its own worktree, and each unit enters `main` only when the
Navigator has validated it. The units, as planned on 2026-11-30:

- DS-001 alone. Done and integrated on 2026-11-30.
- DS-002, DS-003 and DS-004 together, because the briefing, the language and Start and set up only make
  sense as one chain.
- DS-005 after DS-001, on its own or with the chain.
- DS-006 after DS-002 and DS-004, with them or after.
- DS-007 last.

Each integration is a merge commit, so a unit can be taken out again by reverting that commit.

## Closure (2026-12-19)

The Navigator closed this capability. DS-001 to DS-004 and DS-006 are done (DS-006 through CR375); DS-005, what the canvas shows on day one, was discarded because the canvas on the first day is not important and will be done another way. Left as Change Requests: [CR381](../../refinement/rs036-journey-and-pi-setup-improvements/cr381-a-journey-icon-from-an-svg.md), the icon (was DS-007), and [CR382](../../refinement/rs036-journey-and-pi-setup-improvements/cr382-see-a-journeys-folder-drift-and-decide.md), the drift of a folder (was DS-006.TS-2 and US-2).

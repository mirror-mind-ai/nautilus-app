[< RS034](index.md)

# RS034: Scope Analysis and Grouping Into Implementation Turns

**Written:** 2026-12-28, at the Navigator's request, so the seven captured CRs can be taken in unified turns of implementation, as RS045 was.
**Basis:** the seven CR documents and the files they name, read, not run. Where a file list is a proposal for the build to confirm, it says so.
**Not a plan:** nothing here is approved or ordered by the Navigator. It proposes groups, an order and what blocks each.

## Revised Grouping (2026-12-29, the Navigator's word)

The remaining open CRs are regrouped; the analysis below stays as the record of the first reading.

- **CR405 is dismissed**, incorporated into CR440: the first-run walk named its friction (the first screens, the setup message, the New Journey form) and built it. CR406 had been dismissed into CR405 on 2026-12-28.
- **Settings turn (CR427 and CR437).** One turn, two slices on one branch, validated in order: CR427 (model intents out and in) first, then CR437 (delete a Mirror home on purpose). Both touch the Settings section and one page, `guide/settings.md` with its pt-BR pair, so the page is edited once in the turn. CR437 is destructive: its slice needs the preview, the backup and the refusal rule before anything is removed. The clash rule of CR427 and the home rule of CR437 are the Navigator's to decide at the start of the turn.
- **Name turn (CR435).** Its own turn, alone: the first run and Settings, the two places that ask the person's name.
- **Order:** not set. Recommendation: the Settings turn first (CR427 is the convenience a new person meets earliest), then CR435.


## The Seven CRs Side by Side

| CR | What it changes | Where | Core | Decisions still open | Difficulty |
|---|---|---|---|---|---|
| 369 | An **Add a Mirror…** button in Settings opens the first-run screen over the bound home, with a Cancel | `App.tsx` (`runtimeOnboardingEditing`, `createAndBindMirrorHome`, the Mirror home section), `MirrorHomeSetup.tsx`, `onboardingNameHandoff.ts`, manual | no | what happens to a turn in flight; the desk folder of a second Mirror | medium |
| 370 | The Mirrors opened are listed in Settings, the open one marked, with **Switch** and removal of an unavailable entry | a small file in the channel's data folder (a new Rust module beside `mirror_home.rs`), the same Settings section, manual | no | when the list is written (so a Mirror bound before it appears); the same turn-in-flight question | medium |
| 404 | The Journey a new Mirror starts with | the Core's `createHome` seeds `personal-growth` from its template tree; the app passes only `homePath` and `userName` (`mirror-host/host.mjs`) | maybe | which Journey, or none, or a choice; Core template or an app step | medium |
| 420 | The Mirror Guide persona in every new Mirror, with its desk | a persona template (Core) or a step after `createHome` (app); its text generalized and written per language; `guide/personas.md` and pair | maybe | where it is seeded; first thing seen or one among the others; the text | large |
| 405 | How a Journey is set up | not known: the friction is not named | no | what is wrong; it needs a walk first | not estimable |
| 406 | A first canvas in a Journey just created | the app already makes the Journey's folder and writes five starting files at creation (`journey_ground.rs`); a sixth file, or the agent at the end of setup | no | content; who writes it | medium |
| 427 | Export and import Model Intents in Settings | `ModelIntentsPanel.tsx`, `modelIntentsStorage.ts`, `model_intents.rs`, a native save and open of a file, manual | no | what an import does with a clash by name; with a model this machine lacks | medium |

## What Ties Them

- **One Mirror, then several (369, 370).** Both change the Settings section "Mirror home" and the same event, the window reloading into another home (`reloadForBoundHome`). The question of a turn in flight is asked by both and should be settled once. The question the desks left to these two (CV-015.DS-002: two Mirrors on one computer share `~/Mirror Personas/<id>` without warning) is also theirs. 370 needs 369 for its list to have something to list beyond the bound home. The code supports the entry point already: the setup screen is shown over a valid binding whenever `runtimeOnboardingEditing` is on (`App.tsx:8413`), so 369 is a button that sets it and a Cancel that clears it.
- **What a new Mirror holds (404, 420).** Both are one question asked twice: who decides what `createHome` seeds. The Core's template tree holds one Journey and twelve personas and the app tells it nothing about either. If the Navigator chooses the Core, both go in one request to the Journey `mirror-core` and wait for its release, as RS045's Turn 4 did. If the app, both are steps after `createHome`, inside `createMarkedHome` of the app's own host, which already works on a staging folder before the rename. I did not check whether the Core offers a call to remove a seeded Journey or to create a persona before the home is complete; that is the first thing to read. Either way, they are decided together, and 420 would otherwise be rebuilt when 404 chooses.
- **A Journey just created (405, 406).** Both live on the path from creating a Journey to a Journey ready to work in: the ground the app makes (`journey_ground.rs`), the agreement it writes (CR375) and **Start and set up**. They are validated by the same walk: a new Journey in a rehearsal home. 406 is the part that is concrete today. CV-017.DS-005 is discarded and takes nothing from this. One fact for its design: the working agreement already tells the agent to write `canvas-instructions.md` and a first `canvas.md` at an end-of-turn review "when the work has a shape of its own"; what is missing is a canvas before the work has one.
- **Settings and a new machine (427).** It touches no onboarding screen and no home. It has its own file, store and panel, and it shares nothing with the others except the manual page `settings.md`, which 369 and 370 also edit.

## Proposed Turns

**Turn 1: more than one Mirror (CR369 and CR370).** One screen and one reload, in the Settings section where a person already chooses a home. It can be cut in two slices on one branch, validated in order: the button and the Cancel first (369), the list and Switch second (370). No Core. It begins by reading what `reloadForBoundHome` does to a turn in flight and to the native Pi processes of the Mirror being left, which neither CR has read. Validation needs two throwaway homes under `~/Mirror Homes/` and never the production one; the dev app's data folder holds its own bindings. Nothing of this was ever seen on Windows, and the first-run screen is where the WSL copy lives.

**Turn 2: model intents in and out (CR427).** Independent of everything else, and the only CR that gives a new person something to bring from another machine. One new native piece (the app opens folders and files with `rfd` today; a save dialog is not used yet) and one rule for a clash. It can go first, last or alone; it blocks nothing and nothing blocks it.

**Turn 3: a Journey ready on its first day (CR406, with CR405 as its walk).** Begins with the walk: the Navigator and the agent create a Journey in a rehearsal home and go from **Start and set up** to a Journey ready to work in, and say what falls short. What that names is CR405's friction and either enters this turn or becomes its own turn. CR406 is built in the same turn: the content of a first canvas and who writes it. If the walk names nothing, CR405 is dismissed or left captured and the turn is CR406 alone.

**Turn 4: what a new Mirror holds (CR404 and CR420).** First a conversation, no build: which Journey a new Mirror starts with and where the Guide is seeded. If the answer is the Core, it ends in a request to `mirror-core` (the Navigator's word is needed there) and the build waits for the Core release and a new pin of the embedded host, as RS045's Turns 5 and 6 did. If the answer is the app, it can be built at once. CR420 is the largest CR here: the text for each language, the desk, the first Conversation, and the decision of whether the Guide is the first thing a new person sees.

## Order and What Ships Where

- **No Core needed, in any order:** Turns 1, 2 and 3. They can travel in the next alpha as far as each is validated.
- **Core possibly needed:** Turn 4, after its decisions. A release refuses a branch pin.
- **A suggested order:** Turn 1, Turn 3, Turn 2, Turn 4. The first two are the heart of a new person's first hour; Turn 2 is a convenience that can be slotted anywhere; Turn 4 waits on the Navigator's two decisions and perhaps on the Core, so its conversation can happen while another turn is being built. If the Navigator would rather see the new person's first screen first, Turn 4's decision comes before Turn 1.

## What Blocks What

| Turn | Needs the Navigator for |
|---|---|
| 1 | the turn-in-flight rule (my recommendation: refuse with a sentence while a turn runs); whether the list is written on bind and on every start (recommendation: both, so a Mirror bound earlier appears by itself); the desk folder of a second Mirror (recommendation: `~/Mirror Personas/<the home's folder name>/<id>` for desks proposed from now on, existing desks untouched) |
| 2 | the clash rule (recommendation: show the change first and let the person choose replace or add, never a silent merge); a binding to a model the machine lacks (recommendation: keep it and mark it, as `unavailableModelReason` already says why) |
| 3 | the walk, with him; the content and the writer of the first canvas |
| 4 | which first Journey, or none or a choice; Core or app; Guide first-seen or among the others; his word in `mirror-core` if the Core |

## Risks Seen in the Reading

- **A reload that loses work.** Adding or switching a Mirror reloads the window, which holds the previous home's lists in memory. If a turn is running, a reload cuts it. This is the one risk that can hurt someone and it is the first thing the build reads.
- **The name typed at first run** is kept in `localStorage` for the new home to claim (CR190) and may assume there is only one first home. A second Mirror is the first time the assumption is tried.
- **Two Mirrors, one desk.** Without the folder rule above, a second Mirror proposes the same desk as the first.
- **404 and 420 touch what every new Mirror contains,** and a mistake there reaches every person who installs. Neither can be tried on an existing Mirror, only on a home created for the purpose.
- **405 may be nothing.** It has no friction, and a story built without one is guessed.
- **The manual.** `guide/settings.md` is touched by 369, 370 and 427, `guide/personas.md` by 420; taking them in turns means one edit and one Portuguese pair per page per turn.

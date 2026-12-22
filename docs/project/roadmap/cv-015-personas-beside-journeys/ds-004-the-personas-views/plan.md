[< Story](index.md)

# Delivery Story Plan - CV-015.DS-004 The Persona's Views

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-22 with corrections to D6, D7 and D10, written into the decisions below
("Aprovo a revisão da DS-004 como proposta. Pode implementar. Sobre as decisões: D1 a D5 -> ok. D6 -> a porta para o
settings deve ser semelhante ao "Edit Journey" de uma jornada. Acessível via click com a direita na sidebar. Assim como na
journey, vamos usar o mesmo form para criar ou editar uma persona. D7 -> clique no nome da persona nas conversas da journey
deve abrir a conversa com a persona (ou o último lugar/tab em que o usuário esteve no ambito da persona, ou seja, é o
equivalente a clicar no icone da persona na sidebar). D8,D9 -> ok. D10 -> Deixa a aba de memória pronta para quando vierem
os dados reais do core. Mostre um conteúdo "coming soon" enquanto nao temos os dados. D11, D12 -> ok"). The revision
followed the Navigator's validation of the first round, with [a new mockup](mockup.html): they agreed with its grammar and
with the administration as a door, named the chamber "Field Chamber" and left a persona's Memory for later. The seven
stories are traceable work packages of this one plan; the Navigator validates at the end of the story, not after each one.

## Delivery Story

The Persona's Views. A persona's place shows the views a Journey's shows, in the same positions and from the same
switcher, each named for what it holds in a Role: Conversation; Desk, the files of the persona's desk, where a Journey has
its Field; Journal, the persona's own record, where a Journey has its Canvas; Memory, ready and saying it is coming soon;
and Briefing. Journeys and personas are
places the person goes to; a chamber is the set of views that grows in every place beside the conversation, turned on or
off in Settings for all of them. The persona itself is changed through a door, as a Journey is, never in a view: one
form creates and edits it, as one form creates and edits a Journey.

## Pull

The Navigator approved the first plan and its mockup on 2026-12-22 and validated the built views the same day (steps 1 to
10 passed, the light themes included). Using them, they asked for the Desk to be what a Journey's Field is, for the prompt
to live with the rest of the persona's settings and the briefing to have a tab of its own, and for a lighter Journal bar:
Reload as an icon, no Open desk folder beside the folder link the header already has. They noticed that these changes
bring a persona close to a Journey, and asked a question a person could ask them: why is a Journey a chamber turned on in
Settings and a persona is not? This revision answers both, and the Navigator agreed with its direction the same day.

## Objective

In the dev app bound to the rehearsal home `~/Mirror Homes/cv015-personas-p2`, with the Field Chamber on, the person opens
the Strategist and finds Conversation, Desk, Journal, Memory and Briefing in the row where a Journey shows Conversation, Field,
Canvas, Memory and Briefing; browses its desk exactly as a Journey's Field, takes a file to the composer and opens a desk
file named in the conversation; reads the journal and the briefing; sees that Memory is coming soon; changes the prompt, name or keywords through the
right-click Edit…, in the form that ＋ opens to create one; clicks a persona's name in a Journey's conversation and lands
in its place; sets the desk up again from the header's ⋯. With the Field Chamber off, a persona's place, like a Journey's, shows
the conversation alone. Settings says what a chamber is in words that hold for both places.

## Child Work Packages

- [CV-015.DS-004.TS-1](cv-015-ds-004-ts-1-the-desk-is-read-from-where-the-core-recorded-it/index.md)
- [CV-015.DS-004.TS-2](cv-015-ds-004-ts-2-the-place-draws-the-chambers-views/index.md)
- [CV-015.DS-004.TS-3](cv-015-ds-004-ts-3-a-journeys-place-stays-as-it-is/index.md)
- [CV-015.DS-004.US-1](cv-015-ds-004-us-1-read-what-a-persona-has-lived-with-me/index.md)
- [CV-015.DS-004.US-2](cv-015-ds-004-us-2-work-at-a-personas-desk/index.md)
- [CV-015.DS-004.US-3](cv-015-ds-004-us-3-the-briefing-in-view-the-rest-behind-a-door/index.md)
- [CV-015.DS-004.US-4](cv-015-ds-004-us-4-one-field-chamber-for-journeys-and-personas/index.md)

## The Grammar

The answer to the person's question, and the rule every decision below follows: **Journeys and personas are where you go;
chambers are what you see there.** A place is a Journey or a persona. A chamber is a set of views that grows beside the
conversation in every place. Today there is one, the Field Chamber. With it off, every place shows its conversation
alone; with it on, every place shows the same positions. A position keeps its name across places unless what it holds is
a different kind of thing.

| Position | In a Journey | In a persona | What differs |
|---|---|---|---|
| Conversation | Conversation | Conversation | nothing |
| Field | Field, the Journey's working folder | Desk, the persona's desk folder | only the root; one browser draws both |
| Record | Canvas, the drawn state of a project with an arc | Journal, the dated account of a Role without one | the kind of document, on purpose |
| Memory | Memory, what Mirror kept about the Journey | Memory, what Mirror learned with this persona, in any Journey; coming soon until its data is read (D10) | only the filter |
| Briefing | Briefing | Briefing | nothing |

Administration is not a position: it is a door. A Journey is changed through Edit… in its row's menu and set up again from
its header's ⋯; a persona is changed and set up again through the same two doors. One form creates and edits a Journey;
one form creates and edits a persona. Ariad, a Journey's method, has no
position in a persona's place: the method serves projects with an arc, and a Role has none.

## Prepare

**The first round, built and validated on 2026-12-22.** On the branch `cv-015-ds-004-the-personas-views`: `784ba2fc`
(TS-3's pins), `7fda8366` (TS-2, a model of four views and their drafts), `880215e3` (TS-1, `read_persona_journal` and
`open_persona_desk`), `c6505db1` (US-1, Journal), `0a379cf2` (US-2, Prompt and Settings), `84695055` (TS-3's fences),
`e528edf9` and `1627724e` (the tabs' ink on light themes). The Navigator's result is in [the test guide](test-guide.md).
What stays of it, what changes and what goes is D9.

**What exists, read from the code on 2026-12-22 (not run).**

- **A Journey's views come from one switcher, gated by the chamber.** `OperationalWorkspaceSwitcher`
  (`src/app/OperationalWorkspaceSwitcher.tsx`) draws Conversation, Field, Canvas, Memory, Briefing and Ariad, each shown
  by `isOperationalSurfaceShown` against the chambers (`src/domain/appChambers.ts`, CR393): `JOURNEY_CHAMBER_VIEWS` are
  `artifacts`, `canvas`, `memory` and `briefing`, persisted under the chamber id `journey`, off by default. A switcher left
  with one tab is not drawn (CV-012.DS-001). Today the persona's place draws its own `PersonaPlaceViews` instead, in the
  same row, and ignores the chamber.
- **The Field is one browser over one native root.** `JourneyDocumentationBrowser` lists, previews, opens, reveals and
  takes files to the composer through `list_journey_documentation`, `read_journey_document`, `open_journey_document`,
  `open_journey_folder` and `reveal_journey_artifact` (`src-tauri/src/main.rs`), each resolving its root with
  `registered_journey_root(app, journey_id)`, which reads the local Journey registry. The links a conversation draws to
  local files are classified against the same root (`classify_chat_local_reference_at`). A persona's subject key resolves
  to nothing there today.
- **The turn already resolves a persona's desk.** `persona_desk::desk_workspace` answers the recorded desk for a persona's
  subject key (`persona--<id>`), from the Core's record, before the Journey's path is planned; the conversation's working
  folder in the header ("Working in ~/Mirror Personas/strategist") comes from it, and its link already opens the folder.
- **The Field remembers its tree per Journey.** `rememberedView` and `onViewChange` keep the expanded folders and the shown
  file in the Journey view memory (`journeyViewMemory`), which the preference file keeps by Journey id.
- **The Briefing is one document.** `BriefingDocument` (`src/app/JourneyBriefingPanel.tsx`, CR401) draws a briefing as
  Markdown with a reload icon (↻) and a Set up again action (CR375); its words speak of a Journey.
- **The administration of each place.** A Journey's Edit… is in its row's menu (`openEditJourney`); its header's ⋯ holds
  "Set up this Journey again…", hidden for a persona today. A persona's row menu (`PersonaContextMenu`) offers Open, Set up
  desk again and Delete; CR217's dialog (`PersonaScreen`) edits name, description, prompt, keywords and image and deletes,
  and opens from a persona's name beside an answer.
- **The chamber's words name the Journey.** Settings › Chambers (`src/app/ChambersSettings.tsx`) says "Journey Chamber":
  "The Journey's views beside its conversation: Field, …". The code's comment already says the Journey is the field
  where chambers grow, not one of them. The manual does not mention chambers yet (RS040 is unreleased).
- **A Journey's Memory is read by the app's host, not by the Core.** `listJourneyMemories` (`mirror-host/host.mjs`) reads
  the home's database read only, `WHERE journey = ?`. A persona's Memory may be the same read by `persona`, if the memories record it (D10).

## Decisions to Confirm Before Implementation

1. **D1, the grammar above.** Journeys and personas are places; a chamber grows in every place. The persona's place draws
   the Journey's `OperationalWorkspaceSwitcher`, with the labels of the place: Conversation, Desk, Journal, Memory, Briefing, in
   the Journey's order and with the Journey's icons for each position, so the position reads at a glance.
   `PersonaPlaceViews` goes. The place opens on Conversation.
2. **D2, one Field Chamber.** Settings › Chambers names it **Field Chamber** and says what it holds in both places (the
   appendix). The persisted chamber id stays `journey`, so no preference is migrated; only the words and the comments
   change. Its switch governs both places: off, a persona's place shows its conversation alone, as a Journey's does,
   including the Journal. The default stays off (Navigator, 2026-12-20).
3. **D3, the Desk is the Field.** The Desk view is `JourneyDocumentationBrowser` itself, every action included (tree,
   preview, open, reveal, copy path, take to the composer). The native root resolver accepts a persona's subject key and
   resolves it to the desk the Core recorded, as `desk_workspace` does for the turn; nothing reaches it from a path the
   frontend sends, and a Journey's resolution is unchanged. A link in a persona's conversation to a file at its desk opens
   it in the Desk, through the same resolution. The Desk's expanded folders and shown file are remembered per persona for
   the session (D8). With no desk, the Desk says so and offers Start and set up; with a gone desk, its last path.
4. **D4, the Journal is lighter.** As built in the first round (the desk's `journal.md` as written, read only, read again
   when the view opens, when a turn of this persona ends and on Reload), with two changes: Reload is the ↻ icon the
   Briefing and Memory use, and Open desk folder goes, since the header's folder link opens the desk.
5. **D5, the Briefing has its own view.** Drawn by `BriefingDocument`, read only, with ↻, the line saying the agent writes
   it, and the Set up again action reading Set up desk again, which does what the row's menu does. The Journey's briefing
   check (its Status, Stage and language findings) is not drawn for a persona: those findings are a Journey's.
6. **D6, the administration is a door, the Journey's two (corrected by the Navigator).** Right-clicking a persona's row
   offers Edit…, as right-clicking a Journey offers Edit Journey…, and it opens the persona's form. One form creates and
   edits a persona, as one form creates and edits a Journey: CR217's edit and CR222's creation become one dialog with two
   modes. Both carry name, id, description, prompt and routing keywords; creating, the id is typed and the image waits for
   the persona to exist; editing, the id is read only with a note saying why, and the image and Delete are there. The
   Personas tab's ＋ opens it to create. The header's ⋯ shows Set up desk again… where a Journey's shows Set up this
   Journey again…. No Prompt or Settings view.
7. **D7, a persona's name is a way to its place (corrected by the Navigator).** A persona's name beside an answer, in a
   Journey's conversation, opens the persona's place on the view it was last on in the session (Conversation at a
   launch), exactly as clicking its row in the sidebar does. The form is reached only through Edit…. A name whose persona
   is no longer in Mirror stays a name, with nothing to open.
8. **D8, the view is remembered for the session only.** Returning to a persona while the app is open shows the view it was
   on and, in the Desk, the folders it had open; a launch opens on Conversation. Nothing of a persona is written to the
   Journey view memory or to any file (TS-3's fence, kept).
9. **D9, what the first round becomes.** Kept: TS-1's `read_persona_journal` and the journal parser; US-1's Journal view,
   lightened (D4); TS-3's pins and fences; the tabs' ink fix, which moves with the switcher. Changed: TS-2's model, which
   loses the four views and the drafts and gains the labels by place and the gate by chamber and desk. Removed:
   `PersonaPlaceViews`, `PersonaPlaceEditor.tsx` (Prompt and Settings), the drafts and their stale-save words,
   `open_persona_desk` (no view uses it), and the split of `PersonaScreen` into fields shared with the views; the dialog
   becomes the one form of D6, which creates and edits, and CR224's test returns to its form on `main`. The manual's two questions written for
   Prompt and Settings are rewritten. New commits on the same branch; the history keeps both rounds.
10. **D10, a persona's Memory is ready and coming soon (corrected by the Navigator).** The Memory position stands in a
    persona's place now, under the Field Chamber, and says it is coming soon until the data of what Mirror learned with
    that persona is read; reading it is later work. Finding for that work: the Journey's Memory is read by the app's own
    host (`listJourneyMemories`), so a persona's may be the same read filtered by `persona`, if the memories record the
    persona; this is to be confirmed with the Core when the data is asked for.
11. **D11, nothing else.** No Core change. No Ariad and no Canvas for a persona; no read of a persona's memories. No edit of the journal, the briefing,
    `agreements.md` or `dossier.md` from the app (the Desk previews them as the Field previews any file). The Working
    Agreement's end-of-turn words are not changed here (the thin journal found in the first plan stays a separate
    question).
12. **D12, where the work lives.** The same branch `cv-015-ds-004-the-personas-views`, worktree `~/.cache/nautilus-cv015`,
    continued on top of `1627724e`.

## Scope

- The native root resolver for a persona's subject key, reaching the Field's commands and the conversation's link
  classification; `open_persona_desk` removed (TS-1).
- The pure model: labels by place, the views shown by chamber and desk, the session's memory of the view and the Desk's
  tree (TS-2).
- Fences: a Journey's place, its Field, its view memory and the dialog's doors as before (TS-3).
- Journal lightened and Memory coming soon (US-1); the Desk view (US-2); the Briefing view, the two doors, one form to
  create and edit, a persona's name leading to its place, Prompt and Settings removed (US-3);
  the Field Chamber's words and its gate on a persona's place (US-4).
- The manual: `docs/manual/guide/personas.md` and its pair rewritten for the new views and doors; a chamber question
  where the manual speaks of Settings, and its pair (US-1 to US-4).

## Non-Goals

- Any change in the Mirror Core, the persona's record or the desk's starting files.
- Reading a persona's memories (D10), Ariad or Canvas.
- A switch per view in Settings (CR393 keeps it for later), a second chamber.
- The persona's fields themselves, beyond joining creation and edit in one form.
- The Working Agreement's words.

## Acceptance Behavior

```text
Given the Field Chamber on and the Strategist with a desk
When the person opens its place
Then Conversation, Desk, Journal, Memory and Briefing stand where a Journey's views stand, opening on Conversation

Given the Field Chamber off
When the person opens the Strategist, then a Journey
Then each shows its conversation alone, with no row of views

Given the Strategist's Desk
When the person expands work/ and takes a file to the composer
Then it behaves as a Journey's Field, rooted at the desk the Core recorded

Given a Strategist answer that names work/financas-pessoais-economia-mensal.md
When the person clicks it
Then the file opens in the Desk

Given the Strategist's Journal
When the person looks at its bar
Then it has the ↻ icon and no Open desk folder

Given the Strategist's row, right-clicked
When the person chooses Edit…
Then the persona's form opens to edit, the one ＋ opens to create, with its id read only, the image and Delete

Given the Strategist's Memory
When the person opens it
Then it says it is coming soon

Given a Journey conversation where the Strategist answered
When the person clicks its name beside the answer
Then the Strategist's place opens on the view it was last on

Given a persona with no desk
When the person opens its Desk, Journal or Briefing
Then each says there is no desk yet and offers Start and set up

Given a Journey
When its place is drawn
Then its altitudes, its views, its Field and its view memory are as before
```

## Implementation Contract

- **Test first, one story at a time:** TS-3's new pins first (the Journey's Field and its switcher's labels), green on the
  current code; TS-2 (pure); TS-1 (Rust, on temporary folders); US-4; US-2; US-1; US-3, which removes what D9 removes;
  TS-3's fences after. Each story starts with its failing test and lands in its own commit (`CV-015.DS-004.US-2: ...`)
  saying why it exists.
- **The mockup is the drawing.** The views follow [the mockup](mockup.html) as approved; a departure found while building
  is brought to the Navigator before it is built.
- **Where the work lives:** D12. The shared checkout stays on `main` and takes only documentation records, staged by path.
- **Suites** in a clean environment with a throwaway `HOME`, detached from this shell's `MIRROR_*` variables; cargo with
  `CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target`; cargo and vitest never in parallel; the real-host tests on the dev
  pin's runtime. After any roadmap edit, `npm run -s roadmap:check`; after the manual, `npm run -s manual:translations`.
- **No production home, no `~/.mirror-minds` path, no real Journey's folder and no `~/Mirror Personas` is touched by any
  test.** The Rust tests make their desks in temporary folders. The rehearsal home is written only by the dev app.
- **Nothing outside the children is absorbed.** A finding is recorded and brought to the Navigator.
- **The records follow the code:** story statuses, the DS and CV rows and the canvas move in the same turn as the stories,
  on `main`, by path.

## Validation Route

The agent runs the suites after each story and records them in [the test guide](test-guide.md). The Navigator validates
once, at the end, in the dev app opened from the worktree, bound to the rehearsal home `~/Mirror Homes/cv015-personas-p2`
(bound since the first round; `cv017-ds002` is kept beside as `runtime-home.v2.json.before-cv015-ds004` and restored
afterwards), with the Field Chamber on for most steps and off for one. The Strategist's desk is the real one at
`~/Mirror Personas/strategist`, read and never changed by the agent; Writer has no desk. The turn that asks for validation
gives the exact command and reminds that a running `tauri:dev` must be closed before it, since the binding is read at
launch.

## Stop Conditions

Stop and ask the Navigator if: the suites are not green before the revision starts; the dev app is found bound to the
production home; any step would write outside the rehearsal home, the worktree or a test's temporary folder; the Field
cannot be rooted at a desk without changing how a Journey's root resolves; the switcher cannot draw a persona's labels
without changing a Journey's; creation and edit cannot share one form without losing a field; a departure from the mockup is needed; or the
scope no longer fits what is found.

## Approval Gate

The revision is not built until the Navigator approves it and [the mockup](mockup.html). Approval confirms D1 to D12 as
proposed (or as corrected), the mockup's frames and the appendix's words, and authorizes local implementation and local
commits of the seven stories and the dev app's binding to the rehearsal home for validation, nothing else. Pushing, any
release, any merge into `main` and closing stories `done` remain the Navigator's explicit words.

---

## Appendix: the Words for Approval

The texts the app will show, held by the stories' tests: a change here is a change there. `<Name>` is the persona's
display name.

### The views

A Journey: `Conversation` · `Field` · `Canvas` · `Memory` · `Briefing` (unchanged). A persona: `Conversation` · `Desk` ·
`Journal` · `Memory` · `Briefing`.

### Memory

| Where | Words |
|---|---|
| Title and line | `Memory` · `Coming soon` |
| Body | `What Mirror learns with <Name>, in any Journey, will be here.` |

### Desk

The Field's own words, with these where the root is named:

| Where | Words |
|---|---|
| Root | `<Name>'s desk` |
| No desk | `<Name> has no desk yet` · `Its desk is a folder of its own, where it keeps its journal, its agreements and its work.` · `Start and set up` |
| Desk gone | `<Name>'s desk is gone` · `It was at <path>. Set the desk up again to work at it.` · `Set up desk again` |

### Journal

| Where | Words |
|---|---|
| Title and line | `Journal` · `<Name>'s own record of where it has been with you, kept at its desk.` |
| Reload | the ↻ icon, `Reload the journal` as its label and title |
| Under the file | `journal.md · changed <when>` |
| No desk, desk gone, no file, not readable | as approved in the first round |

### Briefing

| Where | Words |
|---|---|
| Line | `Kept by Mirror for <Name>, written by the agent at its desk` |
| Reload | the ↻ icon, `Reload the briefing` |
| Set up again | `Set up desk again` with the Journey's own sentence for what it does |
| Empty | `<Name> records no briefing text yet. It is written when the desk is set up.` |

### The doors

| Where | Words |
|---|---|
| Row menu (right-click) | `Open` · `Edit…` · `Set up desk again` · `Delete…` |
| Header ⋯ | `Chapters…` · `Set up desk again…` · `Reset agent context…` |

### The form, to create and to edit

| Where | Words |
|---|---|
| Title | `New persona` creating; `<Name>` editing; eyebrow `Persona` |
| Id | `Id`; creating, `Cannot be changed once the persona is created.`; editing, read only, `The id is this persona's id in Mirror. Its Conversation and memories are kept under it, so it cannot be changed here.` |
| Image | creating, `An image can be chosen once the persona is created.`; editing, CR218's control as it is |
| Actions | creating, `Cancel` · `Create persona`; editing, `Delete persona…` · `Close`/`Discard` · `Save` |
| Other fields | as they are today: `Name`, `Description`, `Prompt`, `Routing keywords` and their notes |

### Settings › Chambers

| Where | Words |
|---|---|
| Intro | `A chamber is a set of views the app has grown beside the conversation, in every Journey and every persona. Turn a chamber on to see its views in every place, or off to keep only the conversation.` |
| Card | `Field Chamber` · `The views beside every conversation: in a Journey, Field, the files of its folder; Canvas, the drawing its agent keeps; Memory, what Mirror kept from it; and Briefing, the text the agent reads every turn. In a persona, Desk, the files of its desk; Journal, its own record of where it has been with you; Memory; and Briefing.` (Memory named in a persona since the Navigator's correction to D10) |

### The manual (English; the Portuguese pair follows them)

- **How do I talk with a persona?** (rewritten) Open the Personas tab and choose a persona. Its place opens on
  Conversation, the one conversation that persona keeps with you, apart from every Journey. With the Field Chamber on,
  Desk, Journal, Memory and Briefing stand beside it, where a Journey shows Field, Canvas, Memory and Briefing. A persona's
Memory says it is coming soon.
- **What is a persona's journal?** (kept, one line changed) Its Reload is the ↻ icon, and the desk's folder opens from the
  link under the persona's name.
- **Where do I change a persona's prompt, name or desk?** (rewritten) Right-click the persona's row and choose Edit…: the
  prompt, name, description, routing keywords and image are there, and Delete. It is the same form ＋ opens to create a
  persona. A persona's name beside an answer in a Journey takes you to its place.
  Set up desk again is in the row's menu, in the ⋯ menu above the conversation and in its Briefing.
- **What is a chamber?** (new, where the manual speaks of Settings) Journeys and personas are where you go; a chamber is
  what you see there. The Field Chamber holds the views beside the conversation in every place. With it off, every
  Journey and persona shows its conversation alone.

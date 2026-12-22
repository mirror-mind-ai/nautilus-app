[< Story](index.md)

# Delivery Story Plan - CV-015.DS-004 The Persona's Views

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-22 with D1 to D11, [the mockup](mockup.html) and the appendix as proposed ("Aprovo o plano e o mockup da DS-004 como propostos. Pode implementar."), built the same day, waiting for the Navigator's validation. The branch was cut from local `main` at `85635cfd`, the commit that holds this plan, one documentation commit after the `00a2d9c9` D11 names. The five stories are
traceable work packages of this one plan; the Navigator validates at the end of the story, not after each one.

## Delivery Story

The Persona's Views. A persona's place shows four views where a Journey shows its altitudes: Conversation, as today;
Journal, the persona's own record kept at its desk; Prompt, who the persona is; and Settings, its name, image, how the
Mirror chooses it, its desk and its briefing. What the person reaches today through a dialog over the conversation becomes
the place itself.

## Pull

The Navigator asked on 2026-12-22 to plan DS-004 in detail ("Planeje em detalhes a DS-004 da CV-015"), the same day
DS-003 closed `done` (app merge `fa0a3f19`, Core merge `61d44307`). The CV allows it: DS-004 needs DS-002 (the journal it
shows), which is done, and its own mockup before build, which this plan brings. It needs nothing of the Core, so it is
not held by the Core's release after C10.

## Objective

In the dev app bound to the rehearsal home `~/Mirror Homes/cv015-personas-p2`, the person opens the Strategist and moves
between four views: reads its journal as the persona wrote it at the desk, edits its prompt in the place, and finds in
Settings its name, image, description and keywords, the desk's folder with a way to open it and to set it up again, the
briefing the agent wrote, and the deletion. A Journey's place, its altitudes and the dialog a persona's name opens from a
Journey conversation behave as before.

## Child Work Packages

- [CV-015.DS-004.TS-1](cv-015-ds-004-ts-1-the-desk-is-read-from-where-the-core-recorded-it/index.md)
- [CV-015.DS-004.TS-2](cv-015-ds-004-ts-2-the-place-knows-its-four-views/index.md)
- [CV-015.DS-004.TS-3](cv-015-ds-004-ts-3-a-journeys-place-stays-as-it-is/index.md)
- [CV-015.DS-004.US-1](cv-015-ds-004-us-1-read-what-a-persona-has-lived-with-me/index.md)
- [CV-015.DS-004.US-2](cv-015-ds-004-us-2-shape-a-persona-in-its-own-place/index.md)

## Prepare

**What exists today, read from the code on 2026-12-22 (not run).** The app's `main` at `00a2d9c9` (DS-001 to DS-003
merged), the embedded Core at `665061c1` (dev pin).

- **The place has two tabs, and one of them is not a view.** `PersonaPlaceViews` (`src/app/PersonaPlaceHeader.tsx`)
  draws Conversation, always selected, and Prompt, whose click calls `openPersona` and opens CR217's dialog
  (`PersonaScreen`, `src/app/PersonaScreen.tsx`, `role="dialog"`) over the conversation. The place is drawn on the
  Journey surface with `PERSONA_PLACE_SURFACE` fixed to the operational chat (`src/app/App.tsx`); a Journey's altitudes and
  its operational switcher are hidden when a persona is selected.
- **CR217's dialog holds everything but the desk.** `PersonaForm` edits name, description, prompt and routing keywords
  together (`PersonaFields`), saved by `updatePersona` with the reading's `expectedUpdatedAt` and only the changed fields
  (`personaChanges`); the image and medal apply at once and stay on the device (CR218); the deletion opens CR223's
  confirmation. The same dialog opens from three doors: the place's Prompt tab, a persona's name beside an answer
  (`PersonaOpenerContext`, also inside a Journey conversation) and the sidebar's creation flow.
- **The desk is the Core's record, and the app already reads it.** `persona_desk_state` (`src-tauri/src/persona_desk.rs`)
  answers none, ready (with the folder) or gone (with the folder it had), from the desk path the Core keeps (CR238). The
  briefing is read with `read_persona_briefing` and written only by the agent and by the setup (DS-002). The desk's
  starting `journal.md` is `# Journal` or `# Diário` and one dated line; after that the persona writes it at its
  end-of-turn review, by the Working Agreement's words (`src/domain/personaDeskAgreement.ts`).
- **A bounded read of a file inside a folder exists.** `read_journey_document_at(root, relative)` (`src-tauri/src/main.rs`)
  canonicalizes, refuses an escape from the root, answers text, an image preview or "unavailable" with a reason (oversized,
  binary). It is reached today only through `read_journey_document`, which resolves a registered Journey's root; nothing
  reads a file from a persona's desk, and nothing opens the desk's folder.
- **Markdown is already drawn.** `ArtifactMarkdown` renders the Journey's Briefing view and the Field's previews.
- **What the journal holds in practice.** On 2026-12-22 the Strategist's real `journal.md` has one line after three
  conversations and a file written to `work/` at the person's request: the end-of-turn review did not tell that passage.
  The Coach's has two. The Journal view will show what the persona writes; whether it writes enough is a question of the
  Working Agreement's words, not of this view (D10).

## Decisions to Confirm Before Implementation

1. **D1, four views in the place.** Conversation, Journal, Prompt and Settings, in that order, as tabs where a Journey's
   altitudes are. Prompt stops opening the dialog. The place opens on Conversation, as today.
2. **D2, the Journal is the desk's `journal.md`, as written.** Read from the folder the Core recorded, never from a path the
   frontend sends; drawn as Markdown in the file's order, without parsing passages, reordering or editing. Read only: the
   journal is the persona's voice, and the person changes it by asking the persona. Read again when the view opens, when a
   turn of this persona ends, and on Reload. Above it, the date the file last changed.
3. **D3, its name on screen is Journal.** The open question of the CV (the person's own journal, `mm-journal`, also exists)
   is settled by the line under the title, "<Name>'s own record of where it has been with you, kept at its desk.", rather
   than by another word: the app shows the person's journal nowhere, and the desk's file and the Working Agreement already
   say journal. The Portuguese desk's heading stays the file's own (`# Diário`).
4. **D4, Prompt is the prompt alone.** The editor takes the place's height, with Save and Discard. The description, which
   CR217 put beside the prompt, moves to Settings beside the routing keywords, because the Mirror chooses a persona by both.
5. **D5, Settings holds the rest and the desk.** In this order: the persona (image and medal, applied at once as today;
   name); how Mirror chooses it (description, routing keywords; saved together with the name by one Save); the desk (its
   folder, Open desk folder, Set up desk again; Start and set up when there is none; the path it had when it is gone); the
   briefing, read only, drawn as Markdown, with a line saying the agent writes it; Delete persona last, behind CR223's
   confirmation, saying the folder is kept.
6. **D6, the doors from outside keep the dialog.** A persona's name beside an answer, in a Journey's conversation or in the
   place, still opens CR217's dialog, so a Journey's conversation is never left to read a persona. Prompt and Settings are
   drawn from the same field components the dialog uses, so there is one editor in two frames, and the dialog loses
   nothing. Creation stays the dialog it is.
7. **D7, a draft survives a switch of view.** An unsaved change in Prompt or Settings is kept, per persona, while the app
   is open; its tab shows a dot. Saving keeps today's guard: a persona changed elsewhere since it was read refuses the save
   in words, and the person reads it again. Quitting the app loses the draft, as closing the dialog does today.
8. **D8, a persona without a desk has its Prompt and Settings.** They are the Mirror's persona, not the desk's. Its
   Journal says there is no desk yet and leads to the setup that Conversation offers (DS-002); a gone desk is said with its
   last path. Settings shows the same in its Desk section.
9. **D9, the view is remembered for the session only.** Returning to a persona while the app is open shows the view it was
   on; a launch opens on Conversation. Nothing is written to the Journey view memory (`journeyViewMemory`), which keeps
   only Journey ids, nor to any file.
10. **D10, nothing beyond the four views.** No Core change. No view of the desk's other files: Open desk folder reaches
    `agreements.md`, `dossier.md` and `work/` in the system's file manager; a Files view of the desk is a candidate for
    later if use asks for it. The Working Agreement's end-of-turn words are not changed here; the finding above is
    recorded, and a change to them would be its own Change Request.
11. **D11, where the work lives.** The branch `cv-015-ds-004-the-personas-views`, cut from local `main` at `00a2d9c9`
    (it holds DS-001 to DS-003, unreleased), in the worktree `~/.cache/nautilus-cv015`, switched to the new branch; its
    previous branch `cv-015-ds-003-the-territory` is already merged and stays as it is.

## Scope

- Two native commands in `src-tauri/src/persona_desk.rs`: `read_persona_journal(persona)`, through the bounded read on the
  recorded desk; `open_persona_desk(persona)`, the recorded folder in the system's file manager (TS-1).
- A pure model of the place's views, the gate by the desk's state, the session's memory of the view and the drafts (TS-2).
- The Journal view (US-1); the Prompt and Settings views from CR217's field components, `PersonaPlaceViews` with four tabs
  (US-2).
- Fences that a Journey's place and the outside doors stay as they are (TS-3).
- The manual: `docs/manual/guide/personas.md` and its Portuguese pair, the first question changed and two new ones, the
  `covers:` header naming the new files (US-1, US-2).

## Non-Goals

- Any change in the Mirror Core, the persona's record or the desk's starting files.
- Editing the journal, the briefing, `agreements.md` or `dossier.md` from the app.
- A Files view of the desk, a canvas for a persona, specific conversations (DS-005).
- The routed persona inside a Journey, and the dialog's own fields or behaviour.
- The Working Agreement's words.

## Acceptance Behavior

```text
Given the Strategist with a desk whose journal.md holds three dated lines
When the person opens its Journal
Then the three lines are drawn as the file has them, with the date the file changed

Given a turn of the Strategist that adds a line to its journal
When the turn ends with the Journal open, or the person opens it afterwards
Then the new line is there without a Reload

Given a persona with no desk
When the person opens its Journal
Then it says there is no desk yet and offers Start and set up; Prompt and Settings work

Given the Strategist's Prompt with an unsaved change
When the person opens Settings and comes back
Then the change is still there and the Prompt tab shows it is unsaved

Given the Strategist's Settings
When the person changes its description and saves
Then the Mirror's persona has the new description and the prompt is untouched

Given a Journey conversation where the Strategist's name appears beside an answer
When the person clicks the name
Then CR217's dialog opens over the conversation, as before

Given a Journey selected
When its place is drawn
Then its altitudes, its operational views and its view memory are as before
```

## Implementation Contract

- **Test first, one story at a time:** TS-3's pinning tests first, before any change; TS-2 (pure, on fakes); TS-1 (Rust,
  on temporary folders); US-1; US-2; TS-3's fences after. Each story starts with its failing test and lands in its own
  commit (`CV-015.DS-004.TS-2: ...`) saying why it exists.
- **The mockup is the drawing.** The views follow [the mockup](mockup.html) as approved; a departure found while building is
  brought to the Navigator before it is built.
- **Where the work lives:** D11. The shared checkout stays on `main` and takes only documentation records, staged by path.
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
(its binding is kept beside as `runtime-home.v2.json.cv015-personas-p2`; the current one, `cv017-ds002`, is kept beside
and restored afterwards). The Strategist's desk there is the real one at `~/Mirror Personas/strategist`, read and never
changed by the agent; the Navigator's own turns may add to its journal. The turn that asks for validation gives the exact
command. The steps, with pass and fail conditions, are in the test guide.

## Stop Conditions

Stop and ask the Navigator if: the baseline suites are not green before any change; the dev app is found bound to the
production home; any step would write outside the rehearsal home, the worktree or a test's temporary folder; the views
cannot be drawn without changing a Journey's altitudes or its view memory; the dialog cannot keep its fields and doors while
sharing its components; a departure from the mockup is needed; or the scope no longer fits what is found.

## Approval Gate

Implementation does not start until the Navigator approves this plan and [the mockup](mockup.html). Approval confirms D1 to
D11 as proposed (or as corrected), the mockup's four frames and the appendix's words, and authorizes local implementation
and local commits of the five stories and the dev app's binding to the rehearsal home for validation, nothing else.
Pushing, any release, any merge into `main` and closing stories `done` remain the Navigator's explicit words.

---

## Appendix: the Words for Approval

The texts the app will show, held by US-1's and US-2's tests: a change here is a change there. `<Name>` is the persona's
display name.

### The views

`Conversation` · `Journal` · `Prompt` · `Settings`

### Journal

| Where | Words |
|---|---|
| Title and line | `Journal` · `<Name>'s own record of where it has been with you, kept at its desk.` |
| Actions | `Reload` · `Open desk folder` |
| Under the file | `journal.md · changed <when>` |
| No desk | `<Name> has no desk yet` · `Its journal is kept at its desk, and begins on the day the desk is set up.` · `Start and set up` |
| Desk gone | `<Name>'s desk is gone` · `It was at <path>. Set the desk up again to keep a journal.` · `Set up desk again` |
| No file | `<Name>'s desk has no journal.md yet.` · `It is written at the end of a turn when something worth telling happened.` |
| File not readable | `Nautilus could not read <Name>'s journal: <reason>.` · `Try again` |

### Prompt

| Where | Words |
|---|---|
| Title and line | `Prompt` · `Who <Name> is. Mirror loads it on every turn <Name> answers.` |
| Unsaved | `Changed, not saved.` · `Discard` · `Save` |
| Refused | `<Name> was changed elsewhere since it was read. Read it again to see the change before saving yours.` · `Read again` |

### Settings

| Where | Words |
|---|---|
| Sections | `Persona` · `How Mirror chooses it` · `Desk` · `Briefing` |
| Image | `Choose image…` · `Remove image` · `The image is kept on this device, never in Mirror.` |
| Notes kept from CR217 | `Mirror chooses a turn's persona by this description.` · `Separated by commas or lines.` |
| Desk | `Open desk folder` · `Set up desk again`; with none, `No desk yet.` · `Start and set up`; gone, `The desk was at <path> and is gone.` |
| Briefing | `Written by the agent at the desk's setup and as it works. Set up desk again brings it up to date.`; with none, `No briefing yet: it is written when the desk is set up.` |
| Delete | `Delete persona…` · `The desk folder is kept.` |

### The manual (English; the Portuguese pair follows them)

- **How do I talk with a persona?** (changed) Open the Personas tab and choose a persona. Its place opens on Conversation,
  the one conversation that persona keeps with you, apart from every Journey. Beside it are Journal, Prompt and Settings.
  A persona a Journey's conversation calls on answers inside that Journey and never gets a place of its own; its name
  beside an answer opens the persona in a dialog, so you stay in the Journey.
- **What is a persona's journal?** (new) The persona's own record of where it has been with you, kept in `journal.md` at its
  desk and written by the persona at the end of a turn when something worth telling happened. The Journal view shows it
  as written; to change it, ask the persona. It is not your own journal in the Mirror.
- **Where do I change a persona's prompt, name or desk?** (new) Prompt holds the prompt. Settings holds the image, the name,
  the description and routing keywords the Mirror chooses it by, the desk's folder with Open desk folder and Set up desk
  again, the briefing the agent wrote, and Delete persona, which keeps the folder.

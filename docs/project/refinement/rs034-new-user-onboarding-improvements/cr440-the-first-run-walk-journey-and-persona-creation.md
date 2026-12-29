[< RS034](index.md)

# CR440: The First-Run Walk: Journey and Persona Creation and Setup

**Status:** done 2026-12-29, validated by the Navigator in two rounds on the dev build; merged into `main` as `cc0547c1` (`git merge --no-ff rs034-turn-3`), not released. Absorbed CR438, CR439 and CR429.
**Difficulty (estimated):** medium to large: forms, one first screen, prompts and one path rule, all small on their own
**Driver:** Navigator
**Delivery:** branch `rs034-turn-3` (worktree `~/.cache/nautilus-rs034-t3`), one commit per finding; not merged, not released
**Requested:** by the Navigator on 2026-12-29, when the walk of the first Mirror ended: "a caminhada acabou". The adjustments found on the way are gathered here into one CR, as asked, instead of one CR per finding.
**Manual:** the pages that describe creating a Journey and a persona, the first-run page, and their Portuguese pairs, in the commit that builds them.

## Findings

1. **Journey folder at the root.** A Journey created at the root with no shared folder is proposed at `~/Mirror Journeys/<slug>`, without the Mirror's name, both in the form's preview and at creation. CR404's fix (`f8116a8d`) covered only the Journey that works without a folder, not this path. A persona's desk already uses `~/Mirror Personas/<home>/<id>` (checked in `persona_desk.rs`). Decision open: the folder inside the home, or the root without the name, with the "Working in" rule adjusted too.
2. **Language under More options.** The Create Journey form shows Language only under "More options", closed by default, with the system's language chosen. The Navigator's reason: people rarely change it. Whether Edit Journey has the same field was not checked.
3. **The Create Journey form keeps only what is decided.** Name and Description are shown; Slug is proposed from the Name, as a persona's Id is, and edited under "More options" with Parent and Folder. The notes that explain the form's effect ("Create X under Root. It will be appended after the existing Journeys...") go. Folder stays in the form; moving it out would create the folder later, which was not recommended.
4. **The first screen of a Journey is as a persona's is.** The card of six items ("Ready to talk") is replaced by a title, one sentence saying what setup does, **Start and set up** as the primary button, **Start without setting up** as the secondary, and one line with the folder. What each briefing section means moves to the manual. Copy to be reviewed.
5. **The conversation starters leave the first screen.** On a Journey whose briefing is incomplete, one question and the button **Set up this Journey** take their place (the button leads to the setup message that exists). On a Journey whose briefing is complete, the four starters stay, in the conversation. The question text is open.
6. **Creating a persona closes the form and selects the persona.** Today `App.tsx` (CR222) opens the new persona's edit screen, which flashes and shows the image choice. The Navigator asked for the form to close and the persona to be selected in the list. The image is chosen later, from the persona's **Edit…** menu.
7. **The setup prompts ask for the icon.** The setup message of a Journey and of a persona tells the agent to say that the person chooses the icon it drew, in the button that exists for a persona (CR425) and that CR429 adds to Edit Journey.
8. **CR429, the Journey's own icon as its image in one step,** moved here from RS037 (`10bfc045`). It is part of the same change to the Journey's appearance.
9. **The first Mirror starts with the normal send.** The send-with-a-chosen-intent setting (CR433) is kept per machine and per app channel, so a new home inherits it. The Navigator agreed the setting is the machine's; whether a home that has never been used starts with the normal send was left open.
10. **The first screen hides the sidebar until the conversation starts.** CR439 holds this, with **Skip** beside the start button, which starts the conversation without a message. Absorbed into this CR.

## Decisions (the Navigator, 2026-12-29)

- **Finding 1:** the folder inside the home: a root Journey with no shared folder is proposed at `~/Mirror Journeys/<home folder name>/<slug>`, the same rule as "Working in", in the preview and at creation from one plan.
- **Findings 4 and 5:** the texts below were approved by the Navigator before the build ("Textos aprovados, pode construir").
- **Finding 9:** the machine's setting stands. A new home inherits the send-with-a-chosen-intent setting as any home does; nothing changes, and finding 9 is dropped.
- **CR438 and CR439** are absorbed: built and validated within this CR, and closed with it.

## Approved Texts

The labels of buttons stay in English, as the rest of the interface. The sentences follow the Journey's language, as the start texts of CR404 do: English, or Brazilian Portuguese for a `pt-BR` Journey.

**The first screen of a Journey (finding 4, CR438).**

- Title: "Set up {name}" / "Configure {name}".
- Sentence: "Setting up writes this Journey's briefing and a map of its folder, so the agent knows what the Journey is for and where your work is. It is done once; Set up this Journey again brings it up to date." / "Configurar escreve o briefing desta Journey e um mapa da pasta dela, para que o agente saiba para que ela serve e onde está o seu trabalho. É feito uma vez; Set up this Journey again atualiza depois."
- Folder line: "Folder: `<path>`" / "Pasta: `<path>`".
- Buttons: **Start and set up** (primary), **Start without setting up** (secondary).

**The line above the setup message in the Composer (CR438).** The message stays in the Composer; it is not sent at once (only My Mirror's **Start now** sends at once, CR404).

- "This is the setup message Nautilus wrote for this Journey. Read it, change what you like and send it: the agent writes the briefing and the folder map. Nothing is sent until you send it." / "Esta é a mensagem de configuração que o Nautilus escreveu para esta Journey. Leia, mude o que quiser e envie: o agente escreve o briefing e o mapa da pasta. Nada é enviado até você enviar."

**An empty conversation of a Journey whose briefing is incomplete (finding 5).**

- Title: "What do you want to do in {name}?" / "O que você quer fazer em {name}?"
- Sentence: "Write it below, in your own words. If you want the agent to know this Journey first, set it up." / "Escreva abaixo, com suas palavras. Se quiser que o agente conheça esta Journey antes, configure-a."
- Button: **Set up this Journey**, which places the setup message that exists.

## Build Plan

One worktree from `main`, `rs034-turn-3`, tests first, one commit per finding, in this order: the root folder (finding 1, Rust, with a test that ties the preview to the creation); the Create Journey form (findings 2 and 3); creating a persona (finding 6); the first screen and the Composer line (finding 4); the empty conversation (finding 5); the Journey's own icon (finding 8, CR429) and the setup prompts that name it (finding 7); the first screen with the sidebar hidden and **Skip** (finding 10, CR439). The manual pages and their Portuguese pairs go with the commit that changes what they describe.

## Acceptance

- A root Journey made with "Create a folder for me" is proposed and created at `~/Mirror Journeys/<home folder name>/<slug>`; a folder at the old place, `~/Mirror Journeys/<slug>`, is left alone and never taken by a new Journey.
- The Create Journey form shows Name and Description; Slug, Parent, Folder and Language are under "More options", closed, already chosen; the explanatory notes are gone.
- Creating a persona closes the form and leaves the new persona selected in the Personas list.
- A Journey just created shows the title, the sentence, the two buttons and the folder line, and no card of six items; after **Start and set up**, the line above the Composer says what the message is.
- An empty conversation of a Journey with an incomplete briefing shows the question and **Set up this Journey**; with a complete briefing it shows the four starters.
- A Journey whose folder holds `icon.png` takes it as its image in one step from Edit Journey; the setup messages of a Journey and of a persona ask the agent to tell the person to choose it there.
- A new Mirror's first screen shows no sidebar until its conversation starts, by **Comece agora** or by **Skip**; then the sidebar appears and does not hide again.
- Seen in a dev build by the Navigator in a rehearsal home, never the production home.

## Built (2026-12-29)

Tests first for each finding, red seen before the code; the suite in a clean environment ends at 574 files and 5032 tests passing, `npm run build` passes, and the Rust suite at 852 tests passing.

- Finding 1, `a8483123`: `journey_workspace.rs` names the Mirror's folder under `~/Mirror Journeys` in one function used by Working in and by the root default; every level under `~/Mirror Journeys` is checked for a link; a test ties the form's preview to the create.
- Findings 2 and 3, `9f698102`: `NewJourneyFields.tsx` holds the form's fields, More options opens on its own when a field there is not valid, and the button says **Create Journey**.
- Finding 6, `65cda44b`: after **Create persona** the form closes and the persona is selected as its row selects it.
- Findings 4 and 5, `74eff586`: `journeyFirstScreen.ts` holds the approved texts; the six-item card (`JourneyLevelCard.tsx`) is removed; the question and **Set up this Journey** show in an empty conversation of the Journey's own and in a new one.
- Finding 8, CR429, `32a9a136`: `journey_folder_icon` and `use_journey_folder_icon` in `journey_appearance.rs`, and **Use the Journey's icon** in Edit Journey.
- Finding 7, `5e45fe2f`: both setup messages end their icon request with the button's name. The sentence took the Journey message past the 400-word bound its test held, which moved to 420.
- Finding 10, CR439, `ba25b423`: `firstMirrorScreen.ts` deduces the first state; **Skip** and **Settings** on the start screen; the sidebar fades in when the conversation starts (its column appears at once: a grid column is not animated on the macOS 12 floor). The words of **Skip** and its line are proposed, for review in the dev build.

Older tests that read `App.tsx` as text were re-anchored after the change where the behaviour they protect still holds; the ones that encoded a design the Navigator changed (CR222's edit screen after creation, the card's markup) were rewritten with it.

## First validation round (2026-12-29)

The Navigator walked the build and asked for eight changes, built after it with their tests, the suite at 574 files and 5039 tests passing and the build passing:

- Settings left the sidebar for good and sits at the top right, with the header's other controls, before the person's button. It also serves the first screen, so that screen's own Settings button was removed.
- The first screen of My Mirror says "Boas-vindas ao Nautilus" and the Navigator's new second paragraph (the Journey is named for what it does, the Guide can be called again). The Navigator's second text arrived without its "change to", and it was read as the wanted text.
- After **Skip** the four buttons appeared. They were removed from every empty conversation, a Journey's, its other conversations and a persona's: each asks "What do you want to do in this conversation?" and says whose it is and what it inherits. The starters' module and its test were deleted as dead code.
- The screen after creating a Journey is titled **New Journey** and shows no folder line.
- The line over the setup message says what it builds and recommends sending it as it is.
- **Use the Journey's icon** was squeezed into a column; the appearance row now wraps.

## Validation (in the dev build, a rehearsal home, never the production home)

1. Settings, add a new Mirror. It opens on "Ready to start?" with no sidebar, **Start now**, **Skip** and its line, and **Settings** at the corner, which opens and switches Mirrors.
2. Press **Skip**. The conversation starts with no message and the sidebar comes in softly. Close and reopen the app: the sidebar stays.
3. In another new Mirror, press **Start now**: the sidebar comes in while the first turn runs.
4. **+ New Journey**: only Name and Description; More options holds Slug (proposed from the name), Language, Parent and Folder, the folder at `~/Mirror Journeys/<mirror>/<slug>`. The button says **Create Journey**.
5. The new Journey's first screen: "Set up <name>", the sentence, the two buttons and the folder line; a pt-BR Journey speaks Portuguese.
6. **Start and set up**: the line over the composer says what the setup message is. In another Journey, **Start without setting up**: the question and **Set up this Journey** show, no starters; the button places the setup message.
7. After the setup turn, the agent names **Use the Journey's icon**; Edit Journey shows it and it makes `icon.png` the image.
8. In a Journey whose briefing is complete, an empty conversation still shows the four starters.
9. Personas, **＋**, create a persona: the form closes and the persona is selected; its desk setup message, once sent, ends with the agent naming **Use the desk's icon**.

## Falsifier

A new Journey or persona is created at a folder that is not the Mirror's, a form closes and leaves the person with no selected persona, or the first screen shows a control that does nothing useful before the person has started.

## Not Done

- The Navigator's validation; the merge; a release.

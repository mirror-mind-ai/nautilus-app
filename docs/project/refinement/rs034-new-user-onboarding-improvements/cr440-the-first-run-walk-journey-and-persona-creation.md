[< RS034](index.md)

# CR440: The First-Run Walk: Journey and Persona Creation and Setup

**Status:** captured 2026-12-29; decisions taken the same day, texts proposed and awaiting approval; nothing built.
**Difficulty (estimated):** medium to large: forms, one first screen, prompts and one path rule, all small on their own
**Driver:** Navigator
**Delivery:** none yet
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
- **Findings 4 and 5:** the texts are proposed below, for the Navigator to approve before the build.
- **Finding 9:** the machine's setting stands. A new home inherits the send-with-a-chosen-intent setting as any home does; nothing changes, and finding 9 is dropped.
- **CR438 and CR439** are absorbed: built and validated within this CR, and closed with it.

## Proposed Texts (to be approved)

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

- A root Journey made with "Create a folder for me" is proposed and created at `~/Mirror Journeys/<home folder name>/<slug>`; an earlier folder with files is respected, an empty one is not taken.
- The Create Journey form shows Name and Description; Slug, Parent, Folder and Language are under "More options", closed, already chosen; the explanatory notes are gone.
- Creating a persona closes the form and leaves the new persona selected in the Personas list.
- A Journey just created shows the title, the sentence, the two buttons and the folder line, and no card of six items; after **Start and set up**, the line above the Composer says what the message is.
- An empty conversation of a Journey with an incomplete briefing shows the question and **Set up this Journey**; with a complete briefing it shows the four starters.
- A Journey whose folder holds `icon.png` takes it as its image in one step from Edit Journey; the setup messages of a Journey and of a persona ask the agent to tell the person to choose it there.
- A new Mirror's first screen shows no sidebar until its conversation starts, by **Comece agora** or by **Skip**; then the sidebar appears and does not hide again.
- Seen in a dev build by the Navigator in a rehearsal home, never the production home.

## Falsifier

A new Journey or persona is created at a folder that is not the Mirror's, a form closes and leaves the person with no selected persona, or the first screen shows a control that does nothing useful before the person has started.

## Not Done

- Everything: nothing is built.

[< RS034](index.md)

# CR440: The First-Run Walk: Journey and Persona Creation and Setup

**Status:** captured 2026-12-29; nothing built. Its decisions are the Navigator's and are listed below.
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
10. **The first screen hides the sidebar until the conversation starts.** CR439 holds this, with **Skip** beside the start button, which starts the conversation without a message. It stays its own CR, to be built with this one if the Navigator agrees.

## Decisions Still Open

- Finding 1: the folder inside the home (recommended) or the root without the name.
- Finding 5: the text of the question, in English and Portuguese.
- Finding 4: the copy of the sentence and of the folder line.
- Finding 9: whether a home that has never been used starts with the normal send.
- Whether CR438 and CR439 are absorbed by this CR or stay as they are.

## Acceptance

To be written once the decisions above are made. Tests first. Seen in a dev build by the Navigator in a rehearsal home, never the production home.

## Falsifier

A new Journey or persona is created at a folder that is not the Mirror's, a form closes and leaves the person with no selected persona, or the first screen shows a control that does nothing useful before the person has started.

## Not Done

- Everything: nothing is built.

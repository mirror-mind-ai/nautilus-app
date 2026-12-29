---
covers:
  - src/domain/readAgainAfterTurn.ts
  - src/domain/personaLifecycle.ts
  - src/domain/personaEditing.ts
  - src/app/PersonaPlaceHeader.tsx
  - src/app/ActiveJourneyHeading.tsx
  - src/app/JourneyThreadState.tsx
  - src/app/PersonaJournalView.tsx
  - src/app/PersonaDeskView.tsx
  - src/app/PersonaMemoryView.tsx
  - src/app/OperationalWorkspaceSwitcher.tsx
  - src/app/PersonaBriefingView.tsx
  - src/app/PersonaContextMenu.tsx
  - src/app/personaOpener.ts
  - src/app/PersonaScreen.tsx
  - src/domain/personaPlace.ts
  - src/domain/personaJournal.ts
  - src/app/PersonaSidebarSection.tsx
  - src/app/deskLinksContext.ts
  - src/app/LinkifiedText.tsx
  - src/domain/personaList.ts
  - src/app/sidebarPresentationStorage.ts
  - src/app/PersonaDeletionDialog.tsx
  - src/app/PersonaRenameDialog.tsx
  - src/domain/personaRename.ts
  - src-tauri/src/persona_rename.rs
  - src/app/PersonaDeskSetup.tsx
  - src/app/PersonaDeskSetupView.tsx
  - src/domain/personaDeskSetup.ts
  - src/domain/personaDeskAgreement.ts
  - src/domain/personaDeskOpeningMessage.ts
  - src-tauri/src/persona_desk.rs
  - src/app/personaImageStorage.ts
  - src/domain/personaDeskCanvas.ts
  - src/app/personaDeskCanvasStorage.ts
  - src/app/JourneyCanvasSurface.tsx
  - src-tauri/src/persona_briefing.rs
  - src/domain/journeyMemory.ts
  - src/app/JourneyMemoryPanel.tsx
  - src/app/journeyMemoryStorage.ts
  - src-tauri/src/journey_memory.rs
  - mirror-host/host.mjs
  - src/app/FocusedConversationSidebar.tsx
  - src/app/CarryToJourneyDialog.tsx
  - src/domain/personaCarry.ts
  - src/app/personaCarryStorage.ts
  - src-tauri/src/persona_carry_state.rs
  - src/domain/journeyActivity.ts
  - src/app/journeyActivityInputs.ts
  - src/app/PersonaChoiceButton.tsx
  - src/domain/personaChoice.ts
  - src/app/personaChoiceStorage.ts
  - src-tauri/src/persona_choice_state.rs
  - src/app/PersonaMentionList.tsx
  - src/domain/personaMention.ts
  - src/app/PersonaMentionText.tsx
  - src/agent/piProcessStream.ts
  - src-tauri/src/mirror_context.rs
  - src/domain/myMirrorStart.ts
  - docs/project/refinement/rs034-new-user-onboarding-improvements/core-request-c14.md
---

<!-- Claims that rest on the Mirror Core and not on this repository's code: that a persona's desk path and its briefing are
     kept by the Core in the Mirror home (CR238 and CR239 of the Core, read in the request DS-002 made of it), and that deleting
     a persona never touches its folder (the Core's own rule, CR239), and that a persona sees the Journeys in motion and the Mirror learns from its conversation
     (CR240 and CR241 of the Core, read in the request DS-003 made of it), and that a persona chosen for a Journey's conversation
     answers its turns with the Journey kept (C11, requested of the Core by CV-015.DS-007), and that a persona called with an @ in
     a persona's conversation answers that turn with the conversation still held and what is learned filed under the persona it
     belongs to (C12, CR247 of the Core, requested by RS045), and that a new Mirror holds the Mirror Guide, which writes nothing
     to the Mirror without the person's word and a backup first (C14, CR252 of the Core, requested by RS034, its text read in
     `mirror-mind@0.45.0-next.4`). -->

# Personas: Talking with One, and Its Desk

## How do I talk with a persona?

Open the **Personas** tab in the sidebar and choose a persona. Its place opens on **Conversation**, the continuous conversation
that persona keeps with you, apart from every Journey. Above its name the header reads **Active Persona**, where a Journey's reads
"Active journey". A persona with a desk that has never started its conversation shows **Start conversation**; one without a desk
shows **Start and set up**. With the Field Chamber on (Settings, **Chambers**), **Desk**, **Journal**,
**Memory** and **Briefing** stand beside it, where a Journey shows Field, Canvas, Memory and Briefing, and **Canvas** after
**Journal** while its desk keeps one (see "A project at a desk, and its Canvas"); coming back to a persona
while the app is open shows the view you left it on. With the chamber off, the place shows the conversation alone. A persona's
**Memory** shows what the Mirror has learned with it, in any Journey (see below). A persona a Journey's conversation calls on while you talk there is a
different thing: it answers inside that Journey and never gets a place or a desk of its own. Its name beside an answer takes you
to that persona's place, on the view you last left it on, as its row in the Personas tab does; a persona no longer in Mirror
stays a name.

A persona's conversation, while it is empty, asks what you want to do in this conversation and says that it is with the
persona and inherits its desk. It offers no buttons with first messages.

## How do I order the personas, or read them again?

The two small buttons beside **New persona** order the Personas tab: **A–Z**, by name, the order it opens in, and **Recent**, the
persona you last sent a message to first, the ones you have never worked with after them, by name. The app keeps the choice
across a relaunch, apart from the Journeys tab's, and the search and the @ list follow it. With the sidebar collapsed, the column
has an order of its own, told below. The app reads the list again whenever a turn ends, so a persona the agent made, renamed or deleted in a Conversation shows by
itself. One changed outside the app (with the `mirror` command in a terminal, say) shows after the next turn, or at once from
**Reload personas**: right-click the **Personas** tab (or press the keyboard's menu key on it) and choose it.

## How do I choose which persona answers in a Journey's conversation?

In a Journey's conversation Mirror chooses, each turn, which persona answers, by what the message is about, or none. The @ button
under the composer, before 📎, lets you choose instead. While Mirror chooses it is muted, and its tooltip names the persona that
answered the last turn. Click it to open the list: **Mirror chooses**, **Keep** with the last turn's persona, then every persona in
the Personas tab's order, with a search field and the arrow keys. Choose a persona and the button becomes a chip with its name:
that persona answers every turn of this conversation, whatever it is about, until you change it, also after the app is reopened.
The **×** on the chip, or **Mirror chooses** in the list, gives the choice back to Mirror. The choice belongs to the conversation:
another conversation of the same Journey, or a new one, starts with Mirror choosing. Messages written while a compaction runs leave
together as one turn, answered by the persona chosen for the last of them that had one. If a chosen persona is deleted, the
conversation goes back to Mirror choosing and the button says why. A persona's own place has no button: its persona answers there
already.

To ask one persona for a single message, write `@` and its id before the message, as in `@coach` what do you think of this? Typing `@` opens the list of
personas over the composer, narrowed as you type; the arrows and Enter (or Tab) choose, and the app writes `@` and the persona's
id, which is how a persona whose name has spaces is named (`@software-engineer`). A persona whose name has no spaces can also be
named by it, in any letter case. While the message names a persona, a line above the composer says so, with its mark: "Coach
answers this message". That message alone is that persona's; the next follows the button again. An `@` inside a word,
as in an e-mail address, or before a name that is not a persona stays text, and when a message names two personas the last one
answers. The message goes as you wrote it. In a correction sent to a turn already answering, an `@` is only text, and the
composer says so.

In the conversation, an `@` that names a persona, in your messages, in waiting ones and in the agent's answers, is drawn as a
pill in the persona's colour, with its mark and the `@` as written; clicking it opens the persona's place, as its name beside an
answer does. An `@` in code, in a correction, or one that names no persona stays plain text.

## Who answers in My Mirror?

The Mirror Guide, a persona every new Mirror holds beside the others (My Mirror itself is in
[Journeys and Conversations](journeys-and-conversations.md)). It guides you through your own Mirror: what a Journey and a persona
are, how to make your first Journey, and how to set up or change what your Mirror holds. It changes nothing in your Mirror
without your word naming what to change, and it makes a backup first.

When you press **Start now**, the app chooses the Mirror Guide on the @ button of My Mirror's conversation, so it answers
that first message and every turn after it, until you change it, as with any persona you choose there. In any other Journey you
can call it with `@mirror-guide`. Like any persona, it has no desk until you set one up. A Mirror created before this has no
Mirror Guide.

## Can I call another persona in a persona's conversation?

Yes, for one message. In a persona's own place, write `@` and another persona's id before the message, as in `@teacher` explain
what he just said. The list opens as it does in a Journey's conversation, without the persona whose place it is, and the line above
the composer says who answers. That persona answers the message with the conversation in front of it, the earlier answers included,
at this persona's desk, and its answer carries its name. The next message goes back to the persona the conversation belongs to,
with nothing to undo. An `@` of the place's own persona, or before a name that is not a persona, is an ordinary message. The place
still has no @ button: the conversation belongs to its persona.

The persona called only answers. The app tells it, in that turn, that it was called for this message and writes nothing at this
desk: neither the journal, nor the agreements, nor the briefing. That is an instruction to the agent, not a lock on the desk's
files. What the Mirror learns from the turn stays with the persona the conversation belongs to.

## Can I have more than one conversation with a persona?

Yes. Open the persona's row in the Personas tab with the arrow at its right to see its conversations (the arrow is dimmed until the persona's desk is set up, because before that its one conversation is the setup), and choose **New
conversation** to start one. Each runs at the persona's desk, with the same views, and keeps its own history; the persona's
continuous conversation stays the row itself, and choosing the row brings you back to it from any of the others. A persona's row carries the same state mark as a Journey's, and it follows the persona's turns as its row in Activity does. Rename or delete a conversation from its menu, as in a Journey; deleting asks first,
waits while the persona is working, and Mirror keeps a backup of your home before it deletes.

## Where do I follow a persona at work?

In **Activity**, as you follow a Journey. When you send a message to a persona the sidebar goes to Activity, and the persona is
there among the Journeys: under **Working** while its turn runs, with what it is doing and its clock, and under **Need you** when
the turn ended while you were elsewhere, until you open its answer, or when a turn failed or was interrupted. A turn in one of its
other conversations shows on that conversation's line under the persona's row, which takes you there; with the row open, the list
of its conversations tells how each turn ended: **Ready** for an answer you have not opened, **Failed** or **Interrupted**, as a
Journey's list does. Choosing the row takes you to
its continuous conversation, and right-clicking it opens the persona's menu. A persona stays in Activity for a day after you last
worked with it, also across a relaunch of the app; one with nothing running and nothing worked in the last day is not listed there, so every persona is in the
Personas tab and only those at work, or worked today, are in Activity.

In Activity and in the collapsed column, a persona's tile is a circle and a Journey's a rounded square, so you tell them apart
without reading. Under the name, a small person marks a persona's line, in italics, and a small wave arrow a Journey's. When the
row has nothing to do and nothing waiting, that line says what the last turn did, in a few words the app's own model wrote from
the agent's final answer (Settings, **The app's own model**). Without them, it is the title of the Conversation the last turn was sent in: bare while an
answer waits for you, and after **Done:** once the row is at rest. It names only a Conversation that is not the Journey's own, whose title
the app does not keep: when the last turn was in the Journey's own Conversation, or the Conversation has no title, the line is what it was
before, where the Journey sits or **Persona**. A turn that failed or was interrupted keeps its sentence.

With the sidebar collapsed, the narrow column is the same on every tab: the personas that are alive, each with its image
in a circle, or its ◇, and the same state mark, and the Journeys, in one list. The Journeys you pinned come first, in your order; the rest
follow by the last message sent, whether to a persona or to a Journey, the latest first, and what you never worked with comes last. Making or changing a persona or a
Journey does not move it, and neither does its state, which only its mark tells. A persona is there on the terms it is in Activity, and the open one
stays, only marked; a persona with nothing to report is only in the Personas tab. A click opens the persona and a right-click its menu.

## How do I take a conversation to a Journey?

When a talk with a persona becomes work that belongs to a Journey (the next answer says which), choose **Carry to a Journey…** in the **⋯** menu of the persona's place,
pick the Journey and, under **Into**, a new conversation or one already there, the Journey's own included. The Journey opens on
that conversation with a message ready that asks its agent to read the persona's conversation; you send it when you want. A
conversation with something already written in its composer, or one at work, is not used, so nothing of yours is lost. The
persona's conversation stays as it was. A new conversation shows a line on top that takes you back to it; one already there shows
that line above its composer while the message waits. On its next turn in the conversation the thread came from, the persona notes
in its journal where it went. A conversation with nothing sent yet has nothing to carry.

## Where does a project go: the desk or a Journey?

What decides is whose subject it is and where the result stays. A project about the persona's own craft, whose product is the
persona's own documents (an inventory, a plan, a record of decisions), stays at its desk, in `work/`, even when it has a start and
an end: reorganizing your personas, with the persona that looks after your Mirror, is one. A project about a territory of your life
that more than one role enters goes to a Journey, where its stage and its state are there for the others to read; the persona says
which Journey and suggests carrying the conversation there. What a desk project would change outside the desk, such as your
Mirror's identity or a Journey's files, is done only when you say so, naming what; the desk keeps the proposal and the record.

The persona reads this from its desk's briefing. A desk set up before this rule came still has the old one, which sent every
project to a Journey: choose **Set up desk again** on it (below) to bring it the new one. What you or the persona wrote in
`agreements.md` stays as it is.

## A project at a desk, and its Canvas

A project the persona runs at its desk has its own folder in `work/` and one file of state, `work/<project>/project.md`: what it
is for, its stage, the decisions taken with their dates, what is left, and the condition that says it is done. The persona keeps
it, as the desk's agreement asks: the **Desk** section of its briefing names the projects in progress, a conversation about one
starts from its stage and what is left without you telling it again, and the end of a turn updates the file when the project
moved. A project that finishes says so, with its date, and leaves the list.

While a project is in progress the desk also keeps `canvas.html` at its root, one drawing of every project in progress, made
from their `project.md` files. The persona's place then shows **Canvas** after **Journal**, drawn as a Journey's Canvas is, with
when it was drawn, **View in Browser** and ↻; it is read again when a turn with the persona ends. It has no button to teach or
redraw it: the persona redraws it when a project moves. When the last project finishes the persona deletes the file, and the
Canvas leaves the place. A desk with no project shows the views it always did.

A desk set up before this came does not know it yet: choose **Set up desk again** on it (below).

## How do I create a persona, and what does its form ask?

Press **＋ New persona** in the Personas tab of the sidebar. The form, **New persona**, covers the window until you create the
persona or cancel it. It asks for:

- **Name**: what the persona is called, at most 80 characters, on one line.
- **Id**: its id in the Mirror, which the name proposes (lowercase letters, digits and single hyphens, at most 80 characters)
  until you type one yourself. It cannot be changed here once the persona is created; "Can I change a persona's id?" tells how.
- **Description**: what the Mirror chooses the persona by, at most 2,000 characters. It may be left empty.
- **Prompt**: what the persona is told each time it speaks. It is the one field that cannot be empty.
- **Routing keywords**: words that point the Mirror to the persona, separated by commas or lines, each at most 80 characters.
  It may be left empty.

**Create persona** makes it. The form closes and the new persona is listed and selected at once, as a click on its row would
select it. An image is not asked for at the start: choose it later from the persona's **Edit…**. A persona made with the agent in a Conversation, or with the `mirror` command, shows in the list after
the turn ends, with no form at all.

## Where do I change a persona's prompt, name or desk?

Right-click the persona's row and choose **Edit…** (or press the keyboard's menu key on the row), as **Edit Journey…** opens a
Journey's form. The image, the name, the description and routing keywords the Mirror chooses the persona by, and the prompt are
there, with **Delete persona…**, which keeps the folder. It is the same form **＋** opens to create a persona; editing, it shows
the persona's id, which **Change id…** changes (see "Can I change a persona's id?"). The image is kept at once; the rest is kept
with **Save**.

When the persona's desk holds the icon its agent drew, `icon.png`, the form also shows **Use the desk's icon**. It takes that
file as the persona's image, made ready as a file you choose would be, and leaves the file at the desk as it is. It replaces an
image the persona already has only because you pressed it.

The briefing the agent wrote is in the persona's **Briefing** view, to read, with its ↻ and **Set up desk again**; it is not
edited there. The desk's folder opens from the link under the persona's name.

## Can I change a persona's id?

Yes, from its form: **Change id…**, beside **Delete persona…** and apart from **Save**. Type the new id, and the name too if it
should change, and choose **Review**. The Mirror answers what moves with the id (the persona's definition and briefing, its
conversations and memories) and what will name the new id (a persona that inherits from it, a Journey whose default persona it
is, the Mirror's sticky default); Nautilus adds what it moves on this computer (the persona's conversations, who answers them, its
drafts, the model chosen for them and its image). **Change id** makes the change behind a backup the Mirror takes first. The
window then reads everything again, and the persona's place opens under its new id.

When the desk's folder is named by the old id, as a desk Nautilus set up is, **Rename the desk folder** comes checked: the folder
takes the new id where it is, and the Mirror records it there. A folder with another name stays where it is, and so does a desk
with a folder already named by the new id beside it.

The change waits while the persona is working, and while a turn works in any other conversation, since the window reads
everything again after it. An id another persona has, or one the Mirror still keeps history under (a persona deleted with its
conversations, for one), is refused, and nothing moves when the Mirror refuses.

What was already written keeps the old id in its words: messages, titles and the text of memories. The persona's next turn
receives its prompt and briefing again, under the new id. Its colour is taken from its id, so it changes with it. Nautilus keeps
the files it moved from the old id aside, in the `renamed-personas` folder of its data for this home; when it cannot finish moving
them after the Mirror has changed the id, it says what is left and tries again each time the app opens. A home whose personas are
seeded from files with `mirror seed` brings the old id back at the next seed, unless its file changes too.

## What is a persona's desk?

A desk is a plain folder on your computer where a persona works with you: its agreements with you, its journal, its dossier of
what it knows about your territory, and the work it makes. It is the persona's standing office, the way a Journey's folder is the
Journey's. A persona's turn always runs at its desk, so a persona with no desk cannot answer yet: its place shows the setup
screen instead of the conversation.

Choose **Desk** in its place to see the desk's files as a Journey's **Field** shows its folder: the tree, the preview, opening a
file or its folder, copying a path, and taking a file to the composer. A link the persona writes to a file at its desk opens it
there. With no desk yet, or a desk that is gone, the Desk says so and leads to the setup.

## What is a persona's journal?

The persona's own record of where it has been with you, kept in `journal.md` at its desk and written by the persona at the end of
a turn when something worth telling happened. Open the persona and choose **Journal**: it shows the file as written, with when it
last changed, and reads it again when a turn with the persona ends; its ↻ reads it at once, and the folder link under the persona's
name shows the desk in your file manager. The view does not edit it: to change it, ask the persona. It is not your own journal in the Mirror.

## How do I set up a desk?

Open the persona. Its place shows **Set up** followed by the persona's name and "desk", with the folder the desk would be in, which rule chose it,
and what is there now. Press **Start and set up**.

- **Where it goes.** Beside the other desks of this Mirror, when they are in one folder. When this Mirror has none yet, in
  `~/Mirror Personas`, in a folder named after the Mirror's home folder and, inside it, one named after the persona, so two Mirrors
  on one computer never propose the same desk. **Use an existing folder** lets you choose another one. A folder that
  already holds files is accepted, and nothing in it is replaced. A link, a file, your Mirror home and anything inside it are
  refused.
- **Language.** The language of the desk's files and of the agent's replies there. It starts as the language a new Journey
  starts with.
- **What it makes.** The folder, with `agreements.md`, `journal.md`, `dossier.md` and an empty `work/`, each written only when
  it is not there already. Mirror records the folder as the persona's desk and keeps the persona's briefing, the page that tells
  the agent how the desk works.
- **What it places.** A message in the composer, written for you to read, change and send. Nothing is sent for you. Once you
  send it, the agent fills the desk and writes the rest of the briefing. From then on every turn with that persona runs there,
  with the briefing.
- **Its icon.** For a persona with no image and no medal on this device, the message also asks the agent to draw an icon at the
  desk, `icon.svg` and `icon.png`: one symbol on a plain square, kept inside the circle the round avatar shows. It never draws
  over a file that is there, and a persona with an image or a medal is told to draw none. The icon becomes the persona's image
  only when you choose **Use the desk's icon** in its form (below), and the agent is asked to tell you so once it has drawn it.

If the desk was made but the briefing could not be written, the screen says so and pressing **Start and set up** again finishes
it without changing what is there.

## How do I set a desk up again?

Choose **Set up desk again…** in the ⋯ menu above the persona's conversation, or **Set up desk again** in its **Briefing** view, or in the Personas tab right-click the persona's row (or press the keyboard's menu key on it) and choose it there. The app brings the two sections it owns in the
persona's briefing up to the current version, in the language that briefing already names, and places the setup message in the
composer. The message can be sent as many times as you like: the agent compares the desk with what a set-up desk holds, adds only
what is missing and changes nothing else, and says so when nothing was missing. The message is placed only in an empty composer,
never over your words, and the app tells you why when it cannot.

## Where is the desk kept, and what happens when I delete the persona?

The desk is an ordinary folder outside your Mirror home, so it is not in the home's backups; back it up as you do any folder. Mirror
keeps only its path, per Mirror home, so another home or a test build never learns your desks. Deleting a persona removes its
briefing and the recorded path from Mirror and leaves the folder and everything in it on disk; the confirmation says so, with the
folder's path.

## What if the desk folder is gone?

If you move or delete the folder, the persona's turn does not run, and its place shows the setup screen again with the same
folder proposed, saying that the desk is not there. Choose the folder again, or press **Start and set up** to make it anew.

## What does a persona know of my Journeys?

At its desk, a persona sees the Journeys you have in motion: each one's name, its stage and a line of what it is about, as your
Journeys' own briefings say them, drawn as your tree. It sees all of them, whichever persona it is, and nothing more of them: not
their conversations, files or briefings. When a Journey changes, the persona sees the change on its next turn. When you bring up
something that belongs to none of them, it says so and proposes creating one, or asks you where it belongs.

## Where does what a persona learns go?

As in a Journey, the Mirror learns from a persona's conversation once it has been quiet for half an hour. What it learns about one
of your Journeys goes to that Journey, and you find it in the Journey's **Memory** view with the persona's name; **Open the
conversation** takes you back to the persona's place. What concerns none of your Journeys stays with the persona, in the Mirror, and
is not shown in any Journey.

## What is in a persona's Memory?

What the Mirror has learned in conversations where this persona answered: in its own conversation and in any Journey where it was
the voice of a turn, newest first, drawn as a Journey's **Memory** is. Open a memory to read it: it shows the Journey it belongs to,
or **No Journey**, and **At the desk** when it was learned in the persona's own conversation. **Open the conversation** takes you to
where it was learned, the persona's place or the Journey's conversation. Only memories recorded under the persona's current id are
shown; older ones the Mirror kept under another name are not.

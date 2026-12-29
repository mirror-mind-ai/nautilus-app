---
covers:
  - docs/product/app-principles.md
  - docs/project/roadmap/cv-008-conversation-spaces/index.md
  - src/app/ActiveJourneyHeading.tsx
  - src/app/JourneyThreadState.tsx
  - src/domain/myMirrorStart.ts
  - src/domain/readAgainAfterTurn.ts
  - src/domain/appActionLink.ts
  - src/app/JourneyGroundField.tsx
  - src/app/NewJourneyFields.tsx
  - src/domain/journeyFirstScreen.ts
  - src/app/JourneySetupInvitation.tsx
  - src/app/JourneyArrivalSurface.tsx
  - src/domain/firstMirrorScreen.ts
  - src-tauri/src/journey_workspace.rs
  - src/app/JourneyLanguageField.tsx
  - src/app/journeySidebarPresentation.ts
  - mirror-host/host.mjs
  - docs/project/refinement/rs034-new-user-onboarding-improvements/core-request-c14.md
  - src/app/JourneyAgentStatusIndicator.tsx
  - src/app/JourneyActivityList.tsx
  - src/app/FocusedConversationSidebar.tsx
  - src/domain/journeyViewMemory.ts
  - docs/releases/v0.4.0-alpha.30.md
  - docs/releases/v0.4.0-alpha.35.md
  - docs/releases/v0.4.0-alpha.38.md
---

<!-- Claims that rest on a document alone: that the three altitudes are views of one Journey, and that a listed historical
     Conversation does not run by being listed (docs/product/app-principles.md and the CV-008 product contract, not the code).
     Nothing here says what happens in the Conversation of anything other than a Journey. -->

# Journeys and Conversations

A Journey is the place your work lives in. A Conversation is one thread of talk with the agent inside it. This chapter says how
the two relate, how Activity shows a turn's end, what a compaction does, what the header shows, and what the app remembers.

## What is the difference between a Journey and a Conversation?

A Journey is the durable thing: it keeps your work and your Mirror's context about it, and it stays when a Conversation ends. Every
Journey has a Conversation of its own, and it can hold more, which you choose or create from inside it. A Conversation belongs to a
Journey; the Journey does not belong to a Conversation.

Every Journey also has its own Field, the Journey Field (see [The Journey Field](the-journey-field.md)): the place where the agent
reads and creates files. All the Conversations of a Journey use that same Field.

A historical Conversation that the app lists is not executable just because it is listed. It runs again only when you resume it,
by an explicit step that the app checks.

The three altitudes, operational, tactical and strategic, are three views of the same Journey, not three Journeys.

## What does a new Mirror start with?

With one Journey, **My Mirror** (**Meu Mirror** in a Mirror created in Brazilian Portuguese). It is the place to ask the Mirror
about the Mirror: what a Journey is, how to make your first Journey of your own, and how to set up or change what your Mirror
holds, on the first day and on any day after.

Nautilus asks the Mirror Core to create the Mirror in the language for new Journeys, which follows the system's language until
you choose one in Settings, You. The Core has texts of its own in English and Brazilian Portuguese; any other language gets the
English ones.

The first time you open My Mirror it asks "Ready to start?" (**Vamos Começar?** in Brazilian Portuguese), says where you are and what the button will do, and shows one button, **Start now** (**Comece agora** in Brazilian Portuguese). Pressing
it starts the Journey's Conversation and sends a short message at once: the other start buttons place their message for you to
read, change and send, and this one does not, because it is the first thing a person who has just arrived does. The answer
says what the Mirror is and how it can help you, offers to answer your questions and to guide you through the app, and ends by
suggesting your first step, making a first Journey, and every answer after it ends with what you could write next, in plain words. When it is time, it guides you through the app's own **+ New Journey**, in the Journeys tab, rather than
making the Journey itself, and a Journey you make while My Mirror is selected is not placed under it. A Mirror you create opens
on the Journeys tab.

Until that Conversation starts, the window shows only this screen: the sidebar is hidden, so nothing else asks for attention
before the first step. Beside the button, **Skip** (**Pular** in Brazilian Portuguese) starts the Conversation without sending
any message, for a person who already knows the Mirror; the line under it says so, and the Mirror Guide stays at hand with
`@mirror-guide`. **Settings**, among the controls at the top right, stays reachable, and with it switching to another Mirror. When the
Conversation starts, by either button, the sidebar comes in and does not hide again. If the start does not complete, the screen
comes back with the button to try again. The app stores nothing for this: the screen shows while My Mirror is the Mirror's only
Journey and its Conversation has not started, so a Mirror you adopted or have already used opens as always.

My Mirror is not set up and has no folder of its own: its Conversation needs neither. Its **Working in** line names the folder
its agent works in, `~/Mirror Journeys/<mirror>/my-mirror`, where `<mirror>` is the name of your Mirror's folder, which every Journey with no folder of its own gets
in the same way. Clicking it makes that folder, if no turn has made it yet, and opens it.

When a turn ends, the app reads the list of Journeys again, so a Journey the agent made in a Conversation appears without
**Reload Journey tree**.

A Mirror created before this keeps its Journeys as they were and gains no My Mirror.

## How do I make a Journey, and what does its form ask?

In the Journeys tab of the sidebar, press **+ New Journey**, above the tree. The same form opens from **Create Journey…** in
the Journeys tab's menu (right-click the tab), and from **Create a Journey** while you have none. The form, **Create Journey**,
covers the window until you create the Journey or cancel. It asks for two things:

- **Name**: what the Journey is called.
- **Description**: what the Journey is, in at least 20 characters.

The rest comes already chosen, under **More options**, closed until you open it:

- **Slug**: the Journey's id in Mirror, proposed from the name until you change it yourself; from three to eighty lowercase
  letters, digits and hyphens, starting and ending with a letter or a digit. Its Conversations, memories and tasks are kept under
  it, so it cannot be changed afterwards. When the slug does not fit, **More options** opens to show it.
- **Language**: the language of its starting files and of the app's sections of its briefing, and the one the agent is told to
  work in. It starts as the language for new Journeys, from Settings, You.
- **Parent**: **Root**, or the Journey it goes under. Opened from the Journeys tab, it starts as the selected Journey, except My
  Mirror, which is never proposed.
- **Folder**: **Create a folder for me**, which shows where the folder will be, or **Use an existing folder**, with **Choose…**.
  The folder the app makes is inside the parent's folder; for a root Journey, inside the folder your other root Journeys share,
  or else `~/Mirror Journeys/<mirror>/<slug>`, where `<mirror>` is the name of your Mirror's folder.

When the agent suggests a name, a slug and a description, it also writes a link, **Create this Journey**, in its answer.
Pressing it opens this form with those three fields filled in, so nothing has to be copied from the conversation; nothing is
made until you press **Create Journey**.

**Create Journey** creates it. The app selects the new Journey and says "Setting up the Journey…" while it makes the folder and
writes the Journey's working agreement, and then offers **Start and set up**.

That first screen, titled **New Journey**, with **Set up** and the Journey's name under it, says in one sentence what setting up does: the agent writes the Journey's
briefing and a map of its folder, so it knows what the Journey is for and where your work is. It offers **Start and set up** and,
beside it, **Start without setting up**. **Start and set up** opens the conversation
with the setup message in the composer, under a line that says what the message is, a memory structure the agent builds, and that recommends sending it as it is; nothing is sent until you send it. The
sentences follow the Journey's language; the buttons stay in English.

While the conversation is empty and the briefing is not complete, as after **Start without setting up**, the screen asks what
you want to do in the Journey and offers **Set up this Journey**, which places the same setup message, and waits while the
composer holds your words. Once the briefing is complete, an empty conversation asks "What do you want to do in this
conversation?" and says that it is within the Journey and inherits its briefing and its files. A persona's conversation asks the
same and says it is with the persona and inherits its desk. There are no buttons with first messages in any of them.

## In Activity, a Journey shows "turn ended", but I was working in a Conversation. Which one finished?

The Conversation. Since alpha.38, when a turn runs or ends inside a Conversation of a Journey, the sliding bar, the working glyph and
the end mark are on that Conversation's own line, under the Journey. The Journey's row keeps only a quiet sign of it, and it says
the work finished in a Conversation, so you are not led to click the Journey when what ended was one of its Conversations.

A turn that belongs to the Journey's own Conversation keeps its mark on the Journey's row. The Journey's row can still sit in the
**Need you** group while a Conversation under it needs you, so the row and the Conversation's line stay together.

## In Activity, what do the shape of a tile and the line under a name mean?

A Journey's tile is a rounded square, in Activity and in the collapsed column. The line under its name starts with a small wave arrow.
When the row has nothing to do and nothing waiting, the line says what the last turn did, in a few words the app's own model wrote
from the agent's final answer, in the Journey's language. Without that line (no OpenRouter key, the setting off, or a newer turn
not answered yet) it is the title of the Conversation the last turn was sent in, when the app knows it, and otherwise where the
Journey sits. A turn that failed or was interrupted keeps its sentence.

In a Journey's list of Conversations, the line under each title says the same of that Conversation's last turn. With no such line
it is empty, and a Conversation with no message yet says **Not started**.

## Can I compact one Conversation while another works?

Yes, since alpha.30. A compaction holds only its own Conversation: it excludes a turn and another compaction of that same
Conversation, and nothing a sibling Conversation of the Journey does. Two Conversations of a Journey, or of two Journeys, can
compact at once.

When you start a compaction by hand, the sidebar goes to Activity (a collapsed sidebar stays collapsed), and its notice shows in the
Journey's own Conversation. A Journey with three turns running still disables **Compact now** in a fourth Conversation.

## Why does the Conversation's title appear as the headline of the Journey?

Since alpha.38, when a Conversation is open, even before it has any message, its title is the headline of the header of the active Journey, the
strongest line on the screen, with the agent's status beside it. The Journey's name, with its folder, steps down to one small line
above it, so you still see which Journey you are in. With the Journey's own Conversation open, the Journey's name is the headline, as before.

## Does Nautilus remember where I was in each Journey?

Yes, since alpha.35, for each Journey: the open folders of the Journey Field's tree, the file shown, whether the preview was
expanded, the tab (Conversation, Field, Canvas and the others) and the altitude. Leaving the tab or the Journey and coming
back finds the place again, and what is remembered survives closing the app, quitting by the window's X included.

Two things are not remembered: the back and forward history of the Journey Field, and the place you were reading inside a
Conversation. Going back to a Journey takes its Conversation to the end; keeping the point where you were reading is a request the
project has captured and not built.

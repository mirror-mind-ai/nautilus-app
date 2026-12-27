---
covers:
  - docs/product/app-principles.md
  - docs/project/roadmap/cv-008-conversation-spaces/index.md
  - src/app/ActiveJourneyHeading.tsx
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

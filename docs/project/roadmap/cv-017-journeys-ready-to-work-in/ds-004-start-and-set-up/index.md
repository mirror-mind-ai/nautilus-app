[< CV-017](../index.md)

# CV-017.DS-004 - Start and Set Up

**Status:** ✅ Done

Pulled on 2026-12-01, right after DS-003 closed. Flow unit `delivery_story`; the [plan](plan.md) was approved
the same day, the five stories were built on the CV-017 branch and the Navigator validated the Delivery Story in
the dev app that day ([test guide](test-guide.md)). Closed by the Navigator on 2026-12-01 (validation accepted; debt review deferred, nine items).

## Outcome

On a Journey not yet started, Start and set up fills the composer with a short opening message the app
composed, after a notice has said what will happen. The empty conversation shows the Journey's level
in a compact card until the Journey is complete. Start without setting up starts the conversation with
nothing filled in. Both are offered only on a Journey the app set up, whose briefing carries the app's
Working Agreement; every other Journey starts as today until DS-006 (the plan's Decision 1).

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-004.US-1 | Start and Set Up, or Start Without Setting Up | User Story | The not-started surface offers both actions, and a notice before the click says the agent will create and edit files in the Journey's folder | ✅ Done |
| CV-017.DS-004.TS-1 | Compose the Opening Message | Technical Story | A pure composer in the style of `journeyCanvasPrompts.ts` injects the facts the app knows (name, description, parent chain, folder, language) into a message of about eighty words that opens a dialogue, asks no questions, carries none of the fixed text, and says explicitly, in the Journey's language, to write the briefing and to reply in that language from then on (the Navigator, 2026-11-30) | ✅ Done |
| CV-017.DS-004.US-2 | Nothing Is Sent Until I Send | User Story | A line over the composer says the message was written for the person, can be edited, and is not sent until they send it | ✅ Done |
| CV-017.DS-004.TS-2 | The Journey's Level | Technical Story | A pure function reads the level: ready to talk with a usable registered folder and a description, complete when the briefing passes the check of DS-002.TS-3; the icon and the canvas are invitations | ✅ Done |
| CV-017.DS-004.US-3 | The Level Card in the Empty Conversation | User Story | A compact card shows what the Journey has and what it is invited to have, and goes away when the Journey is complete; proposed, for the Navigator to keep or remove: the card can fill the setup message, and the briefing panel says the level | ✅ Done |

## Order

TS-1 and TS-2 come first. US-1 needs both: the message, and the rule of which Journeys the app set up.
US-2 needs US-1. US-3 needs TS-2, and TS-1 for its action. Built in the order TS-1, TS-2, US-1, US-2, US-3. The level "complete" needs
DS-002's check. The message takes the Journey's language and its texts from DS-003: written in
English and Brazilian Portuguese, in English with the language named otherwise.

## Done Condition

Every story above is done, and the Navigator has set up a new Journey in the dev app from the click to
a complete level, sending the opening message themselves.

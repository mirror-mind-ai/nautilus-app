[< RS037](index.md)

# CR430: Tell a Persona from a Journey in the Activity List

**Status:** done 2026-12-27; phase 1 validated by the Navigator's five steps on the dev build and merged into `main` as `a80c77cb`
**Difficulty (estimated):** medium: one row in the Activity tab and the shape of the rail's tiles, a glyph for each kind and a new line under the name, with the data that line needs
**Driver:** Navigator
**Delivery:** merged into `main` as `a80c77cb` (`--no-ff` of `cr-430-persona-journey-activity`, phase 1 commit `ebfb0a12`); not pushed, not released
**Requested:** by the Navigator on 2026-12-27, after CV-015 put personas beside Journeys: in the Activity tab a persona and a Journey are the same tile with another hue, so the two are told apart only by reading. Chosen by the Navigator among six mockup variations, the winner being A + B2 with a wave arrow for the Journey.
**Manual:** `docs/manual/guide/personas.md` (the Activity section) and the page that describes the Activity tab, and their Portuguese pairs, in the same commit as the build.
**Mockup:** [`cr430-mockup/index.html`](cr430-mockup/index.html), drawn with the app's real measures; the glyphs are [`journey-wave-arrow.svg`](cr430-mockup/glyphs/journey-wave-arrow.svg) and [`persona-bust.svg`](cr430-mockup/glyphs/persona-bust.svg). Names in it are invented.

## Friction

In the expanded Activity list, `.journey-activity-row` gives a persona and a Journey the same 30px tile, differing in hue and in what is inside. When
several of each are at work, the person reads the names to know which is which. The line under the name does not help either: for a Journey it is
its place in the hierarchy (`journey.context`), and for a persona the literal word "Persona", which says what the row is and nothing about the work.

## What Is Wanted

The expanded Activity tab gets the shape, the glyph and the line. The collapsed rail gets the shape only (the Navigator, 2026-12-27): a persona's tile a circle and a Journey's a rounded square, with today's size, order, dots and no rule between the two.

- **Shape.** A persona's tile is a circle, a Journey's a rounded square. The sizes, the hue and the status chip are today's.
- **Glyph on the line below the name.** The line starts with a small SVG: a person's head and shoulders for a persona, a wave arrow for a Journey.
  Both are drawn as SVG files and used as masks, so they take the hue of the row and are the same on every system. The Navigator chose the wave arrow
  after the character ⤳ turned out to depend on the system's fonts and to show as a plain arrow. A persona's line is also in italics and its row has a
  thin edge in its hue.
- **The line says something about the last turn.** Phase 1: the title of the Conversation the last turn was in. The status chip already says how it
  ended (Ready, Failed, a time), so the line carries no result prefix; a row in "Earlier today" keeps "Done:" because there the chip shows a time.
  A row with no title falls back to today's line. A Journey no longer shows its place in the hierarchy here, and a persona no longer shows "Persona".
- **The collapsed rail**, on every tab, draws a persona's tile as a circle and keeps a Journey's as a rounded square. Nothing else in it changes.
- **A persona without an image** keeps today's fallback in the circle; the glyph on the line is the same.

## What the Code Does Today (read 2026-12-27, not run)

- `activityLine(journey)` in `src/domain/journeyActivity.ts` returns the line: the `doing` text when working, "Finishing the turn", "The last turn failed",
  "The last turn was interrupted", "Finished. Open it to read the answer", the waiting count, or `journey.context`. `conversationActivityLine` does the
  same for a Conversation row.
- `JourneyActivityInput` (same file) carries `status`, `answerSeen`, `waitingCount`, `lastWorkedAt`, `startedAt`, `doing`, `inside` and `context`; it is built in
  `src/app/journeyActivityInputs.ts`, where a persona's `context` is set to "Persona". It has no field for a Conversation's title.
- `src/app/JourneyActivityList.tsx` renders the rows; `src/app/PersonaSidebarSection.tsx` and `.persona-sidebar-avatar` in `src/styles/app.css` draw the
  persona's tile; `.journey-activity-row` is in `src/styles/presentation.css`.
- Read on 2026-12-27, before building: a title is known only for a Conversation of the catalog's kind `desktop_conversation`
  (`conversationTitleOf` in `src/app/App.tsx`, from `journeyCatalogState`), and the record of worked Conversations
  (`recordWorkedConversation`, CR301) keeps the title only of a Conversation that is not the Journey's own. The Journey's own
  Conversation (`journey_workspace`) has no title in the app's data. So the last turn's title is known only when it was sent in
  one of the Journey's other Conversations.

## Decisions Already Taken

- A + B2, the wave arrow and the person glyph as SVG, the title of the Conversation as the line, no result prefix, the collapsed rail changed only in the shape of the tiles (Navigator, 2026-12-27).
- The app is to run its own models for what only its screen needs, which is why the line is the title in this phase and a generated phrase comes later: see [CR431](cr431-the-apps-own-intelligence-a-model-the-app-calls-for-itself.md).

## Later Phases, Open

- **Phase 2, a phrase composed locally.** The app knows the operations of a turn; a phrase such as "Edited 3 files and ran the tests" could be composed
  from them with no model. To be tried first, to see whether it is enough.
- **Phase 3, a phrase written by a model.** A short phrase of what the turn did, generated by the app's own model (CR431). Only if phase 2 is not enough.

## Acceptance

- In the expanded Activity tab, a persona is a circle and a Journey a square, each with its glyph on the line below the name and the line the title of the
  last Conversation. Seen in a dev build by the Navigator in a rehearsal home, never the production home.
- The collapsed rail shows circles for personas and squares for Journeys and is otherwise as it was; the Journeys and Personas tabs look as they did.
- A persona with no image, and a row with no title, still draw a sensible row.

## Falsifier

A row shows a title from the wrong Conversation, a persona's glyph appears on a Journey, or the rail changes in anything but the shape.

## Built (2026-12-27), What the Navigator Should Know

- The circle and the square in the Activity list, at the compact density too, and the circle on the collapsed rail; the glyphs as SVG
  masks in `presentation.css`; a persona's italics and thin edge, taking its hue through a new `personaHueOf` of `JourneyActivityList`.
- `lastTitle` on the row (`journeyActivityInputs.ts`), said by `activityLine` as designed: bare while an answer waits, **Done:** at rest,
  nothing for a row at work or with messages held, and the sentence kept for a turn that failed or was interrupted. In the real app the
  state is a mark with no word (the mockup's "Ready" and "Failed" chips are drawn), so dropping the sentences of a failure and an
  interruption would have left them unsaid; they stay. A finished answer not yet opened shows the title instead of "Finished. Open it to
  read the answer", the group and the mark saying it.
- **The title is of the wrong kind of Conversation more often than not.** It is shown only when the last turn was sent in a Conversation
  other than the Journey's own, since only those have a title. For a turn in the Journey's own Conversation, or a persona's continuous
  one, the line is today's: where the Journey sits, or "Persona" (and the glyph goes with the line). A newer turn in the own
  Conversation never shows an older Conversation's title. To show a title there, the app needs one for the own Conversation, which is open
  below.

## Open After Phase 1

- A title for the Journey's own and a persona's continuous Conversation: either the Core's catalog gives one (a request to the Core, which
  belongs to the Journey `mirror-core`), or the line says something else there (phase 2, composed locally from the turn's operations, or
  the app's own model, CR431).

## Not Done

- Phase 2 and phase 3 (above); the title for the Journey's own Conversation (above). The Navigator's validation in a dev build, in a rehearsal home.

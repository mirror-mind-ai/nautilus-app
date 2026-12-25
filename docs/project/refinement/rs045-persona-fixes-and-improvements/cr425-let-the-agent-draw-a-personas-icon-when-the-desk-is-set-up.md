[< RS045](index.md)

# CR425: Let the Agent Draw a Persona's Icon When the Desk Is Set Up

**Status:** captured 2026-12-25; nothing built
**Difficulty (estimated):** small to medium: one point added to the desk's opening message and its Portuguese, and a way for the drawn file to become the persona's image; the second part depends on a decision below; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-25: the Journey's setup message asks the agent to create the icon, the same can be done for a persona.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, in the same commit as the build.

## Friction

Most personas have no image and speak behind the ◇ on a colour taken from their id. The three that have one (Analista SQL, Software Engineer, Suporte ao Cliente) got it by hand on 2026-11-08: the Navigator asked an agent in a conversation for four icons (SVG and PNG, 1024 px), and imported three through the persona's image chooser, the day CR218 was validated. A Journey does not need that: its setup message asks the agent to draw one.

## What the Code Does Today (read 2026-12-25, not run)

- **Journey.** `src/domain/journeyOpeningMessage.ts` (CR375) tells the agent to draw `icon.svg` at the root of the Journey's folder (one central symbol, square, `viewBox` 0 0 1024 1024, no text, no embedded images, no external references, at most three solid colours on a transparent background, readable at 32 px on light and dark), to convert it to `icon.png` with a tool the machine already has and install nothing, to check that the corners are transparent, and to leave either file if it exists. The message is idempotent: sent again, it changes nothing that is already right.
- **Persona.** `src/domain/personaDeskOpeningMessage.ts` (DS-002, the Navigator's approval of 2026-12-21) says in its comment: "There is no icon to draw: a persona has its image or medal." So this CR reverses a decision, for the persona that has neither.
- **Where a persona's image lives.** In the app's data folder for the home, `persona-appearance/<id>.png`, 512 px, written by `import_persona_image` (the file dialog) or `choose_persona_medal` (the bundled medals), in `src-tauri/src/journey_appearance.rs`. The agent writes in the desk (`~/Mirror Personas/<id>`), which is another place; nothing today carries a file from one to the other.
- Not read: whether the app takes a Journey's `icon.png` from its folder by itself or only through the chooser; it decides how this CR's second part is built, and the build reads it first.

## What Is Wanted

- The desk's opening message gains a point, in English and Portuguese, like the Journey's: when the persona has no image, the agent draws an icon for it as `icon.svg` in the desk, converts it to a PNG, and leaves what already exists. Under the same rules as the rest of the message: read first, change only what is missing, so sending it twice changes nothing.
- The drawn icon becomes the persona's image. How is a decision (below).

## Decisions This Asks Of The Navigator

- **How the file becomes the image.** Either the app offers it: when the persona has no image and the desk holds an `icon.png`, a button in the persona's screen or an item in its menu chooses it, through the same normalization as an imported file. Or the agent is told to put the file where the app keeps the image, which the CR does not propose: it writes in the app's own data folder from a conversation.
- **When the agent draws.** Only when the desk is set up (the opening message), or also on a request in a conversation.
- **The persona that has a medal.** It keeps it. The agent is told to draw nothing when the persona has an image or a medal; the app knows that, so it can say so in the message's facts, as it says the language.
- **The look.** A persona's image is shown as a round avatar beside its words; the Journey's text asks for a symbol on a transparent background. The first three were app-icon squares on a dark tint. Whether the persona's text asks the same as the Journey's or something of its own, and its wording, are the Prompt Engineer's, written with the Navigator.

## Acceptance

- A persona with no image, set up from its desk, ends with an icon the person can choose as its image in one step; one with an image or a medal is not touched.
- Setting the desk up again changes nothing in what already exists, and says so.
- The Journey's message and its tests are unchanged.
- Seen in a dev build by the Navigator with a rehearsal home, never the production home.

## Falsifier

A persona's image is replaced without the person choosing it, or the agent draws an icon over one the persona already has, or sending the message twice draws two.

## Not Done

- Everything: nothing is built. The change is in the app alone; no Core request is needed.

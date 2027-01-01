[< CV-021](../index.md)

# CV-021.DS-008 - A Messenger-Shaped Pocket

**Status:** 🔄 Building. Captured 2027-01-01 at the Navigator's request, after DS-007 was closed and merged (`ebcb42c4`): "Vamos criar uma nova DS para melhorar o design e experiencia. Eu queria transformar o pocket em algo bem similar ao telegram." The design below was accepted the same day with choices a to f as recommended ("Aceito o desenho da DS-008 com as escolhas a a f como você recomendou. Construa com TDD, começando pela fatia 1."). Slices 1 (the Door) and 2 (the home) are built; slice 3 follows.

## Outcome

The Pocket feels like the messenger the person already uses on the phone. It opens on **Activity**: the Journeys and personas used most recently, each as a row with its picture, its name, the phrase of its last turn and when that turn was. A bar at the bottom switches between **Activity**, **Journeys** and **Personas**, and a field at the top finds a subject by name. A Conversation opens as a chat: a background, the person's messages on the right with their photo, the agent's on the left with the picture of the persona that answered, and the time on each message. What DS-004 to DS-007 do (reading from the end, sending, following the answer, Stop) stays as it is; only how it looks and how one gets to it changes.

## The reference (the Navigator, 2027-01-01)

Two screenshots of a messenger on the Navigator's Android phone, kept outside the repository: the chat list (search at the top, rows with a round photo, name, last line and date, a floating bottom bar with the sections) and a chat (a patterned background, the other person's bubbles on the left in white, one's own on the right in colour, the time inside each bubble, date pills between days, a header with the contact's photo and status). The Pocket takes the shape, not the assets: no logo, wallpaper, icon or colour is copied.

## What the computer already has (read 2027-01-01)

Nothing here needs a new record; the Door would only read what the window already keeps.

- **The person's photo:** `load_user_avatar` (`journey_appearance.rs`), the PNG chosen in Settings, or none.
- **A persona's picture:** `load_persona_images`, the image or medal chosen for it, or none. Without one, the window draws the persona's colour (`personaColour.ts`) behind a ◇.
- **A Journey's picture:** the custom image (`load_journey_custom_image`) or the system icon chosen in `journeyAppearanceById`, in the Journey preferences.
- **When the last turn was:** `lastWorkedAtByJourneyId` in the Journey preferences, keyed by the subject key, a persona's included (confirmed on the test home: `persona--doctor` in both maps).
- **The phrase of the last turn:** `turnPhrases` in the same preferences, the phrase the app's own model writes for a turn (CR431), which the window's Activity shows under the row while that turn is the last one.

## Design proposed

### The home: three sections and a bottom bar

- **Activity** (the one it opens on): the subjects with a recorded last turn, newest first, as rows: round picture, name, the phrase of the last turn (one line, cut with …), and its time on the right (`12:43`, `Yesterday`, `Dec 31`). A subject whose turn runs says **working…** in place of the phrase, in the accent colour, as the messenger says someone is typing.
- **Journeys:** every Journey, in the window's order, as the same rows.
- **Personas:** every persona, by name, as the same rows.
- **Search** at the top of each section filters its rows by name, on the phone, with nothing sent to the computer.
- **The bottom bar** holds the three sections, each with an icon and a label; the section open is marked. Settings of the Pocket (who is paired, forgetting this phone) stay where they are today.

### The Conversation: a chat

- **Header:** back arrow, the subject's picture and name, and below it **working…** while a turn runs, or when the last turn was.
- **Background:** a soft surface with a light pattern of the Pocket's own, following the phone's light or dark mode.
- **Bubbles:** the person's messages on the right, in the accent colour, with the person's photo (or initial) beside them; the agent's on the left, on a white (or dark) bubble, with the picture of the persona that signed it, or of the Journey when no persona signed, and the persona's name at the top of the bubble in its colour, where `◇ Name` stands today.
- **Time** in the corner of each bubble; a date pill between days (`Today`, `Yesterday`, `December 9`).
- **The lines that are not messages** (files sent, a chapter closed, a turn that did not finish, a stopped turn) become small centred pills, like the date.
- **The answer being written** is a left bubble that grows; a stopped turn keeps its bubble with the stopped line under it.
- **Composer:** a rounded field and a round button that is Send, or Stop while a turn runs (DS-007), with **New text below ↓** above it as today.

### How the pictures reach the phone

The subject list gains, for each subject, `lastTurnAt`, `phrase` and `picture` (a short version tag, or none), and a top-level `me` with the person's photo tag. The pictures themselves come from a new read route, `GET /pocket/api/v1/pictures/{kind}/{id}` (and `/pictures/me`), under the same token, with the tag as `ETag` so the phone keeps them and asks again only when one changes. A read-only device sees them, as it sees the list. Pictures are not inlined in the list, so a list of fifty subjects stays small.

## Choices (accepted as recommended, 2027-01-01)

- **a) How Activity is ordered.** Recommended: **newest first, one list**, as the messenger does, with **working…** on the rows at work. The window groups its Activity into Pinned, Need you, Working and Idle; that grouping answers "what needs me", which the phone would then lose. Alternative: the window's groups.
- **b) The line under the name.** Recommended: **the app's phrase of the last turn** (CR431), which is what "the phrase of the last turn" is in the window, is short and costs the Door nothing to read. Alternative: the beginning of the last message, as the messenger shows, which needs the Door to open every subject's Conversation to draw the list. Where there is no phrase, the row shows only the time.
- **c) The person's photo in the chat.** Recommended: **yes, beside every message of the person**, as asked, though the messenger shows no own photo in a one-to-one chat. Alternative: only the agent's picture.
- **d) Whose picture an answer carries.** Recommended: the persona that signed it; with no persona, the Journey's picture; in a persona's own Conversation, the persona's. Without a picture, the persona's colour with ◇, or the Journey's system icon, as the window draws them.
- **e) The background.** Recommended: **a pattern of the Pocket's own**, light, following the phone's light or dark mode. Alternative: a plain soft colour with no pattern.
- **f) Search.** Recommended: **yes**, on the phone, by name, in each section. Alternative: leave it for later.

## Slices

1. **The Door.** **Built 2027-01-01.** `src-tauri/src/pocket_looks.rs` dresses the list from the Journey preferences: `lastTurnAt`, `phrase` only while its `turnAt` is the last turn's (the window's `currentTurnPhrase`), and for a Journey either `picture` (only while its appearance is `custom`) or `icon` (a system icon's id, which the phone draws from the window's own table); each persona's `picture`; and `me`. Each field is absent when the window keeps nothing, and an entry or a preferences file that cannot be read leaves out only what it held. `journey_appearance.rs` gives each stored picture a tag from its size and write time (no byte is read to draw the list) and its bytes only when it is the square PNG Nautilus wrote, never through a link. The routes `GET /pocket/api/v1/pictures/{kind}/{id}` and `/pictures/me` answer `image/png` with the tag as `ETag` and `Cache-Control: private, no-cache`, `304` when the phone already has it, `404 no_picture`, `400 bad_request` for a name the window could not keep a picture under, `503 pictures_unavailable`, and `401` without a paired device; reading is enough. The person's photo is kept per app, so its reader is classified as app state in `home_state.rs`.
2. **The home.** **Built 2027-01-01.** `src/pocket/home.ts` (the sections' rows, search folded for case and accents, the row's time and line, the mark of a subject with no picture), `src/pocket/pictures.ts` (each picture fetched with the token, since an image element cannot send it, and kept by its tag), `Avatar.tsx`, and `SubjectListScreen.tsx` rewritten as the home: title, search, rows, and a floating bar with the three sections. The section open and the search stay when a Conversation is closed. Choices made while building: a row's time shows the year only for a turn more than 180 days old, so yesterday's turn across New Year reads `Dec 31`; a Journey with neither picture nor system icon shows its initial on a colour from its id, where the window shows a dot; the person's photo falls back to `Y`, the window's own default initial. Four tests of DS-002 and DS-004 that described one list under two headings were rewritten for the sections, keeping what they checked (each kind in its place, in order, running ones marked, empty sections named, each subject a button).
3. **The chat.** Header, background, bubbles with pictures and names, times, date pills, the pills of the other lines, the composer. Vitest first; the look itself is confirmed on the phone.

## Acceptance

- The Pocket opens on Activity with the subjects used most recently first, each with picture, name, phrase and time; a subject at work says **working…**.
- The bottom bar reaches Activity, Journeys and Personas; search finds a subject by name in each.
- A Conversation shows the person's messages on the right with their photo and the agent's on the left with the picture of the persona that answered, over a background, with times and date pills.
- Reading from the end, **New text below ↓**, sending, following the answer and Stop behave as validated in DS-004 to DS-007.
- A picture changed on the computer reaches the phone at the next reading of the list.

## Tests of slice 1

Rust: `pocket_looks.rs` (5: the last turn and its phrase by the window's rule, a persona's key kept apart from a Journey of the same id, custom picture or system icon, entries that cannot be read, preferences that cannot be read, the serialised shape); `journey_appearance.rs` (2: tags that change with the picture, the two folders kept apart, non-PNG and bad ids refused, a linked picture refused); `pocket_door.rs` (3: the picture with its tag, `304`, the refusals, and a structure test of the app's wiring). Eleven mutations, each broken by a test. Whole suite: Rust 1,020 passed on both channels. The phone's schema ignores the new fields until slice 2, and the Pocket's Vitest files pass (139).

## Tests of slice 2

Vitest, `src/tests/cv021Ds008PocketHome.test.tsx` (15): the list's new fields, the three sections' order, search, the row's time, line and mark, the picture store (token, tag, refetch on a new tag, nothing on 404 or no answer), the home screen and the wiring. Fifteen mutations, each broken by a test.

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: the sections, the rows, search and the chat as the phone shows them. Slice 1 changes nothing a person sees, only what the Door answers; the manual changes with slices 2 and 3.

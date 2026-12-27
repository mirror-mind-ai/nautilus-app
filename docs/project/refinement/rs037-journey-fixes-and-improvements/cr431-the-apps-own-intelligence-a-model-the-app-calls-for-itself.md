[< RS037](index.md)

# CR431: The App's Own Intelligence, a Model the App Calls for Itself

**Status:** implemented 2026-12-27 on branch `cr-431-app-own-intelligence`; awaiting the Navigator's validation in a dev build
**Difficulty (estimated):** large: a model setting of its own, a call path, the credit count and the privacy pages, before any first use
**Driver:** Navigator
**Delivery:** branch `cr-431-app-own-intelligence`, not merged
**Requested:** by the Navigator on 2026-12-27, deciding CR430: a short phrase of what a turn did, for the Activity list, is a need of the app's screen, and the Core should not grow to serve it.
**Manual:** the page "What stays on my machine" (`docs/manual/guide/what-stays-on-my-machine.md`), the page on what the app and the Core do, the settings page, and their Portuguese pairs, in the same commit as the build; `docs/privacy.md` in the same commit.

## The Decision

**The app calls its own models for what its own screens need.** What a screen needs a model for (a phrase, a label, a summary) is bound to how
the app shows it, and the Core, which serves other front ends too, is not to carry a cost that only the app has. A function in the Core that only the app
would call was weighed and set aside (Navigator, 2026-12-27: "o app tem suas proprias necessidades de inteligencia que vao estar sempre muito associadas
à UX que o core nao precisa ser inchado para atender").

This changes a boundary: today the app does not call a model by itself. Pi and the Core do, and the app's only OpenRouter call is the check of the key
(`src-tauri/src/openrouter_key.rs`) and the learning run (`src-tauri/src/mirror_learning.rs`), which hands the key to the host. Hence this CR, so that the
change is written once, with its costs, and not found piece by piece.

## What It Asks Of The App

- **The key and its absence.** The app already keeps the OpenRouter key. A person who goes on without one gets no generated text and the screen falls back
  to what it had (CR430 falls back to the Conversation's title). Nothing may depend on the text existing.
- **A model of its own.** A setting for the model the app uses for this, apart from the Core's roles, with a small, cheap default, and a way to switch it off.
- **One path.** A single module that makes the call, with its timeout, its failure handled in silence, its language following the Journey's, and its
  tests; no feature builds its own.
- **The credit count.** RS042 (CR407 to CR410) shows what is left of the key. Calls of the app enter that count, or the indicator is wrong by omission.
- **Privacy.** The text of a turn already goes to the configured provider through Pi and the Core. A call by the app is a new path for it. `docs/privacy.md`
  and the manual's page on what stays on the machine say it in the same commit as the build.

## Decided (2026-12-27)

- **The first use is CR430's phase 3** (Navigator: "o primeiro uso é a fase 3"), the phrase of what the last turn did, before trying phase 2.
- **What is sent is the agent's final answer alone**, the message that sums up what it did in the turn; its comments, thinking and tools are not
  (Navigator: "só precisa ser enviado a resposta final do agente que sintetiza o que ele fez no turno"). The turns already leave the machine; what is
  new is that this copy goes to OpenRouter's API, and `docs/privacy.md` and the manual say so.
- **The call is made in the Rust shell**, which already holds the key and already speaks to OpenRouter for the key check (the agent's choice, told to
  the Navigator before building): the key does not travel to the host for it.
- **The credit count:** RS042's indicator (CR408) is not built. CR408 reads `GET /api/v1/key`, the spend of the key itself, so a call made with the same
  key is in that spend with no code of its own. The acceptance below is read that way: the app's calls use the person's key and nothing else.

## Open

- Nothing before validation.

## Acceptance

- One use of the base works with a key and degrades with none, shown in a dev build in a rehearsal home; the credit count includes it; the privacy
  pages and the settings page say so.

## Falsifier

A call goes out with no key set, with the model switched off, or without the count seeing it, or the Core gains a function for it.

## What Was Built

- `src-tauri/src/app_intelligence.rs`: the one module that calls a model for the app. Its setting (`app-intelligence.v1.json` in the app's folder:
  switched on, model `google/gemini-2.5-flash-lite`, the cheapest of the Core's own catalogue) and `app_turn_phrase`, which sends nothing with the
  switch off, with no key kept or with an empty answer, posts to `https://openrouter.ai/api/v1/chat/completions` with a 20 second timeout, and answers
  nothing on any failure. The request carries an instruction (one line, at most ten words, past tense, in the Journey's language) and the final answer,
  a long one by its first and last 3000 characters. The phrase read back is one line, without quotes or a closing period, at most 120 characters.
- `src/domain/turnPhrase.ts`: `reduceFinalAnswer` keeps what streamed after the last comment boundary; a phrase is kept by subject with the instant its
  turn was sent, an older turn's never replaces a newer one's, and it is said only while its turn is the last one sent. It survives a relaunch in the
  preferences (`turnPhrases`) and is forgotten with a deleted Journey.
- `App.tsx` asks for the phrase when a live turn finishes without failure, in the Journey's language (a persona's subject has none kept, so the
  language new Journeys start with). The Activity line says the phrase bare, before the title; a failure, an interruption, the live operation and the
  held messages keep their place above it. Personas get it as Journeys do.
- Settings › Mirror: **The app's own model · OpenRouter**, below the key, with the switch, the model field, **Save model** and **Use** the default.
- `docs/privacy.md`, and the manual's pages on what stays on the machine, the settings, what the app and the Core do, Journeys and Conversations, and
  personas, with their Portuguese pairs.
- Found in the first validation: Pi closes every assistant message with a boundary, the last one included, so a final answer taken as "what follows the last boundary" was always empty and no phrase was ever asked for. The answer is now the last message that said something (`finalAnswerOf`), with a test that ends the turn on a boundary. The shell also prints why a phrase did not come back (`app intelligence:` lines in the dev terminal, never the text).
- Two adjustments asked by the Navigator in validation (2026-12-27): the default model is `deepseek/deepseek-v4-flash` (seen in OpenRouter's catalogue that day), and a Conversation inside a Journey or a persona says the phrase of its last turn in its list, in place of `Desktop · N messages`, which told nothing. The phrase is kept on that Conversation's worked record (CR301), which a new turn rewrites without it, so it is never an older turn's; with no phrase the line is empty, and an empty Conversation still says `Not started`.
- Layout, same validation: the app's own Conversations lose their glyph (Mirror history keeps its own), a turn's phrase is said on the Conversation's line and no longer also on the row of its Journey or persona, and the bar at the edge marks only the selected item (row, persona or Conversation), where a persona's row used to carry one always.
- Tests: `src/tests/cr431AppOwnIntelligence.test.tsx`, written first and seen red; the Rust module's six tests, with an OpenRouter stand-in, written
  with the module and not seen red.

## Not Done

- The Navigator's validation in a dev build in a rehearsal home. The agent has not seen a phrase come back from OpenRouter: the request was checked
  against a local stand-in, not against the real API, and the default model id was read in the Core's catalogue, not called.
- The phrase is said bare, without the **Done:** a title takes at rest, because the English word does not fit a phrase in the Journey's language.
- A phrase lasts while its turn is the last; a newer turn shows the title or the old line until its own phrase comes back, a few seconds later.

[< RS037](index.md)

# CR431: The App's Own Intelligence, a Model the App Calls for Itself

**Status:** captured 2026-12-27; nothing built
**Difficulty (estimated):** large: a model setting of its own, a call path, the credit count and the privacy pages, before any first use
**Driver:** Navigator
**Delivery:** none yet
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

## Open

- Whether the call is made in the Rust shell, which holds the key, or in the Node host. Not read.
- What is sent for a phrase (the last message, the end of the reply, the list of operations) and how little will do.
- Whether the first use is CR430's phase 3 or something smaller, so that the base is proven by one real need.

## Acceptance

- One use of the base works with a key and degrades with none, shown in a dev build in a rehearsal home; the credit count includes it; the privacy
  pages and the settings page say so.

## Falsifier

A call goes out with no key set, with the model switched off, or without the count seeing it, or the Core gains a function for it.

## Not Done

- Everything: nothing is built.

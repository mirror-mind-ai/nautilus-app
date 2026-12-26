[< RS034](index.md)

# CR427: Import and Export Model Intents in Settings

**Status:** captured 2026-12-26; nothing built
**Difficulty (estimated):** medium: a file out, a file in with the checks the store already has, and what an import does to intents that exist or name a model the machine lacks; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-26, for a new user's first setup: "permitir que um usuario import/export suas configuracoes de model intents no settings".
**Manual:** `guide/settings.md` and its pair `pt-BR/guide/settings.md`.

## Friction

A person's Model Intents (a purpose such as "writing" bound to a model and a thinking level per provider, with a line saying when to choose it) are written once, by hand, in Settings, on one machine. A new user starts with none and must invent them; a person who sets up a second machine, or comes back after a reinstall, writes them again. There is no way to hand a set of intents from one install to another, or to start from someone else's.

## Read Before Capturing (2026-12-26), Not Run

- A model intent is a label, an optional `whenToUse` line and up to four bindings (a provider, a model and a thinking level), at most twelve intents, with a provider order (`src/domain/modelIntents.ts`, CR078, CR256, CR257).
- The store is its own file, `model-intents.json`, in the app's data folder, outside `agent-settings.json` and outside the Mirror home; it is read and written by `load_model_intents` and `save_model_intents` (`src-tauri/src/model_intents.rs`, `src/app/modelIntentsStorage.ts`). It holds no secret: the file carries provider and model names, not keys.
- `parseModelIntents` and `serializeModelIntents` already validate the whole shape in TypeScript, and the Rust side validates it again with the same rules, so an imported file can be held to what a saved one is.
- Intents live per machine, so they do not travel with the Mirror home. Whether the Navigator wants them to is not what this CR asks.
- The panel is `src/app/ModelIntentsPanel.tsx`; the manual's settings page is `docs/manual/guide/settings.md`. Whether the app already has a file-picker facility for saving and opening a file was not checked.

## What Is Wanted

- **Export.** In the Model Intents settings, one action writes the person's intents to a file they choose (the same JSON the store holds, so it can be read by a person).
- **Import.** One action reads such a file, checks it with the validation the store already has, shows what it would add or change before changing anything, and applies it only when the person says so.
- A bad file is refused with a sentence that says what is wrong, and changes nothing.

Not decided: what an import does with intents that already exist (replace the whole set, add the new ones, or ask for each one that clashes by name), and what it does with a binding whose model is not on this machine.

## Verify Before Building

- **The clash rule.** Replace, merge, or ask. The Navigator chooses. Merge by label needs a rule for two intents with the same label and different bindings.
- **An unavailable model.** A file from another machine can name a provider the person has not signed in to, or a model that is not in this catalog (`unavailableModelReason` in `modelAvailability.ts` already says why a model cannot run). The import keeps such a binding and marks it, or leaves it out. Choosing is the Navigator's.
- **The limits.** An import that would pass twelve intents, or four bindings in one, is refused as a save would be.
- **The file picker.** How the app opens and saves a file chosen by the person on each of macOS, Windows and Linux; and that the export never writes where the person did not choose.
- **The older shape.** The store reads a 1.0.0 file and writes it back as 2.0.0 or 2.1.0; whether an import accepts the same older shapes.
- **What a new user is offered.** Whether the first-run screen mentions import, or only Settings does. The Navigator's framing is onboarding, so this decides how much of the first experience it touches.

## Acceptance

To be written once the clash rule is chosen. Tests first. At least: an export imported on an empty store reproduces the same intents; a file with an unknown key, a control character in a label, a thirteenth intent or a fifth binding is refused and changes nothing; an import that would change something shows the change first; no key or secret is in the exported file.

## Falsifier

An import changes the store before the person confirms, a refused file leaves a half-applied set, or the exported file carries anything beyond what the store holds.

## Not Done

- Everything: nothing is built.

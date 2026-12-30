[< RS034](index.md)

# CR427: Import and Export Model Intents in Settings

**Status:** built 2026-12-29 on branch `rs034-settings-turn` (the Settings turn, first slice), awaiting the Navigator's validation in the dev build; not merged.
**Difficulty (estimated):** medium: a file out, a file in with the checks the store already has, and what an import does to intents that exist or name a model the machine lacks; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `rs034-settings-turn` (worktree `~/.cache/nautilus-rs034-settings`); not merged, not released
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

## Decided and Built (2026-12-29)

The Navigator's word: an import shows the change and the person chooses to replace or to add, never a silent merge; a model this machine lacks stays in its intent, marked unavailable with the app's reason.

- **Export** writes the store's own text (`serializeModelIntents`) to a file the person chooses (`export_model_intents`, a native save dialog, `model-intents.json` by default); the payload is validated as a save is, so nothing beyond the store leaves.
- **Import** reads a file the person chooses (`read_model_intents_file`, bounded at 64 KB, text only) and `planModelIntentsImport` checks it with the store's own parser, which also reads the older 1.0.0 shape. The preview says how many intents the file holds, which are new, which have a name already used (compared without case or extra spaces), and every model this machine cannot run with its reason. A model the catalog marks unavailable keeps the app's existing sentence; a model the catalog does not list at all gets one new sentence, since the existing reason only covers a Pi extension that did not load.
- **Replace my intents** makes the file's set the person's. **Add the new ones** keeps the person's intents, including those whose name the file also uses, adds the rest (an id already used gets a suffix), and is not offered when nothing is new or the result would pass twelve. **Cancel** changes nothing. A bad file is refused with a sentence and changes nothing.
- What a new user is offered: Settings only; the first-run screen does not mention it.
- Tests first (`rs034Cr427ModelIntentsTransfer.test.tsx`, red before the module existed; a Rust test for the file helpers); the command census goes from 145 to 147. Verified by the suite (577 files, 5068 tests), the build and the Rust suite (859 tests). The native dialogs were not run, and the app was not seen running.
- Manual: `guide/settings.md` and its pt-BR pair, a new question.

## Validation (in the dev build, never the production home)

1. Settings, **Agent** tab, **Model Intents**: under the list, **Move them to another machine** with **Export…** and **Import…**. With no intents, **Export…** is disabled.
2. With two or three intents, **Export…**: a save dialog offers `model-intents.json`; save on the Desktop. The panel says where it was written. Open the file: names, models, levels, no key.
3. **Import…** that same file: the preview says the file holds N intents, that you already have an intent with each name, and **Add the new ones** is disabled. **Cancel**: nothing changes.
4. Edit the file by hand: rename one intent, and add one with a model you do not have (for example `"provider": "openrouter", "model": "some/model"`). Import it: the renamed one shows as new, the missing model is named with its reason. **Add the new ones**: yours stay, the new ones appear, and the missing model is marked unavailable in the list.
5. Import it again and choose **Replace my intents**: the list becomes exactly the file's.
6. Import any other JSON or a text file: a sentence starting "This file is not a set of Model Intents" and nothing changes.

## Falsifier

An import changes the store before the person confirms, a refused file leaves a half-applied set, or the exported file carries anything beyond what the store holds.

## Not Done

- The Navigator's validation; then CR437, the second slice of this turn; the merge; a release.

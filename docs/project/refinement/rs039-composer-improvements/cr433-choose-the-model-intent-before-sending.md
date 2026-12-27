[< RS039](index.md)

# CR433: Choose the Model Intent Before Sending

**Status:** captured 2026-12-27; nothing built
**Difficulty (estimated):** medium: a setting, a menu on the send button, and a send path that waits for a choice; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-27: a setting, off by default, that makes the send button open the list of Model Intents, so that choosing one sends the turn with it.
**Manual:** `guide/settings.md` and its pair `pt-BR/guide/settings.md`, and the composer part of `guide/journeys-and-conversations.md` if it describes sending.

## Friction

Today a turn is sent with the intent chosen beforehand (or the default one). A person who wants a particular purpose for a message has to open the intent menu first, pick, and then send, and can forget to pick, sending the turn with the wrong intent without noticing.

## Read Before Capturing (2026-12-27), Not Run

- The Model Intents are per machine and read through `src/domain/modelIntents.ts` and `src/app/modelIntentsStorage.ts` (CR078, CR256, CR257). A choice of intent for a turn is already a value the composer holds, shown by `src/app/ModelIntentMenu.tsx`.
- The send path and its composer are in `src/app/App.tsx` and the composer components; whether the send button is one place or several was not checked.
- Settings already hold on/off preferences (CR258 and others); this would be one more, persisted per machine.

## What Is Wanted

- A setting in Settings, **Send with a chosen intent**, off by default.
- With it on, the send button opens the list of Model Intents (with their `whenToUse` line). Choosing one sends the turn with that intent. Closing the list sends nothing and keeps the message in the composer.
- With it off, nothing changes: the send button sends as it does today.
- The Enter key follows the same rule as the button while the setting is on, or the Navigator says otherwise.

## Verify Before Building

- Whether Enter sends too, and if so whether it opens the same list or is turned off while the setting is on.
- What happens when there are no intents, or only one: the list still opens, or the turn goes straight with the only one.
- Whether a turn already running, or a message with a slash command (CR412), bypasses the list.
- That the closed list never loses the text, and that a choice made from the list is not remembered as the default for the next turn.

## The Navigator's Answers (2026-12-27)

- **Enter:** with the setting on, Enter opens the list instead of sending. The person moves through it with the keyboard and a second Enter sends the turn with the intent under the cursor. Esc closes the list, sends nothing and returns the focus to the composer.
- **No intents, or one:** the turn goes straight, with no list.
- **A turn already running, or a slash command (CR412):** both go straight, with no list.
- **Closing the list:** by Esc or a click outside, sends nothing and keeps the text. A choice made in the list holds for that send only and is not remembered as the default.
- **The setting is a choice of form, not an on/off (open, raised by the Navigator):** the intent is chosen either below the composer, as today, or when sending. With the second, the label below the composer that names the intent and its model (`ComposerRuntimeFooter.tsx`, with `Current turn:` and `Next turn:` while a turn runs) has nothing ahead of the turn to choose. Whether it disappears or says what the last turn ran with is still to be decided.

## Acceptance

To be written once the Navigator answers the Enter question. Tests first. At least: setting off, the send button behaves as before; setting on, the button opens the list and a choice sends exactly one turn with that intent; closing the list sends nothing and keeps the text; no intents, the behaviour is stated.

## Falsifier

A turn is sent with no intent chosen while the setting is on, or the setting being off changes how the button sends.

## Not Done

- Everything: nothing is built.

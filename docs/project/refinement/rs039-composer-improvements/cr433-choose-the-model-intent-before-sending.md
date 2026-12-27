[< RS039](index.md)

# CR433: Choose the Model Intent Before Sending

**Status:** done 2026-12-27: validated by the Navigator in the dev build, light themes included, and merged into `main` as `a7294a13` (`--no-ff`)
**Difficulty (estimated):** medium: a setting, a menu on the send button, and a send path that waits for a choice; the Navigator corrects it
**Driver:** Navigator
**Delivery:** merged into `main` as `a7294a13`; no release yet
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
- **The setting is a choice of form, not an on/off (open, raised by the Navigator):** the intent is chosen either below the composer, as today, or when sending. With the second, the label below the composer that names the intent and its model (`ComposerRuntimeFooter.tsx`, with `Current turn:` and `Next turn:` while a turn runs) has nothing ahead of the turn to choose. The Navigator decided: it stays as information, `Current turn:` while a turn runs and `Last turn:` after it, and the list opens on the intent of the last turn.

## Acceptance

Tests first, in `src/tests/cr433ChooseIntentWhenSending.test.tsx` (seen red before the code):

- The setting reads two forms, `composer` and `send`, kept per machine under `mirror-desktop:intent-choice-form:v1` and `composer` when absent; Settings shows it as **Choose the intent** on the Agent tab.
- Below the composer, the send is as it was. When sending, two intents or more open the list; none sends as today; one sends straight with it. A correction to a running turn, a queued message and an empty composer never ask.
- The list grows out of the send button, its right edge on the button's (`.send-intent-anchor`), and is compact at the Navigator's word after seeing it (2026-12-27): one line per intent, `<intent> with <model>`, the model named as the footer names it; the `whenToUse` line and the exact binding are on the pointer. An intent no provider can run is shown and skipped by the arrows, which wrap at the ends. It opens on the last turn's intent, then on an intent one of whose models the last turn ran, then on the first that can run. An intent with more than one model that can run (the Navigator, 2026-12-27, option C of three: one line per intent, the models changed on the line, rather than leaving the provider order to decide or a line per model) shows the one in force and `‹ n/m ›`; ArrowLeft and ArrowRight, or a click on the mark, change it without sending, and the line the list opens on shows the model the last turn ran. Esc closes it; the focus returns to the composer.
- A choice made in the list reaches the send as the turn's binding (`startPacket` takes it as `turnIntent`, and every read of the profile inside it uses `turnAgentProfile` or `turnProviderConfig`); nothing is written to the conversation's choice.
- With the second form, the footer label is no control: `Current turn:` while a turn runs, `Last turn: <intent> with <model>` after it, nothing before the first turn. Below the composer, it is unchanged.

Three older guards that pinned `effectiveProviderConfig` and `effectiveAgentProfile` inside the send now pin the turn's names, with a note: the turn's profile is the conversation's unless an intent was chosen when sending.

## Read While Building

- CR412 (slash commands) is not built, so no message is a slash command yet; nothing here lets one through. When CR412 is built, it decides whether a command bypasses the list.
- What the last turn ran with is kept in memory, by conversation. After a restart, the label and the list know only the model the last turn measured (`authoritativeContextStats.providerModel`), so the label names the model without the intent until the next turn.
- The list is drawn with the classes of the intent menu, so it takes its themes.

## Falsifier

A turn is sent with no intent chosen while the setting is on, or the setting being off changes how the button sends.

## Not Done

- The Navigator's validation in a dev build. The agent has not seen the list drawn, the focus move into it, nor the arrows, Enter and Esc run in the app: they are read and tested on markup and source, not run.
- The intent of the last turn is not kept across a restart.

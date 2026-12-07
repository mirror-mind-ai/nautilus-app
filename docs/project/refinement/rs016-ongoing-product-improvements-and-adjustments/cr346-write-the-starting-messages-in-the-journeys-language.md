[< RS016](index.md)

# CR346: Write the Starting Messages in the Journey's Language

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `defe42fa` (code `716a3ff2`), together with its associated CR; no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey: "A new CR for the other prompts the app sends to the composer, including the 4 buttons that appear after we start a Journey."

## Friction

**Read from the code, not yet observed running.**

The app places text in the Composer from four places. Two already follow the Journey's language, or are planned to; one does not, and it is the one the request names.

| Where the text is placed | Language today | Where |
|---|---|---|
| "Start and set up" and the level card's "Write the setup message" | written by hand in English and Brazilian Portuguese; another kept language gets the English text naming it (CV-017.DS-003, DS-004) | `src/domain/journeyOpeningMessage.ts` |
| "Teach the agent to draw on the canvas" and the canvas redraw | English, with a paragraph that names the language; to be written in the language by CR343 | `src/domain/journeyCanvasPrompts.ts` |
| **The four starting buttons** | **English only, with no knowledge of the Journey's language** | `journeyConversationStarters` in `src/app/JourneyArrivalSurface.tsx` |
| Messages held while a compaction runs, put back in front of what the person typed | the person's own words; not written by the app | `src/app/App.tsx`, around line 3896 |

- The four buttons are "Understand where we are", "Explore the current tension", "Recognize what wants continuity" and "Think out loud". Each has a label and a message ("Summarize the current state of this Journey and identify the most important next step.", and so on). They are drawn in two places, both from the same list: the Journey's arrival surface and the empty Desktop conversation (`src/app/EmptyDesktopConversation.tsx`). Pressing one puts its message in the Composer (`setJourneyComposerDraft`) for the person to read and send.
- `journeyConversationStarters` is a constant, so there is no way for it to take the Journey's language: neither component receives the language. A person in a Brazilian Portuguese Journey presses a button and finds an English request in the Composer, which is the situation the Navigator describes for the canvas prompts, with the difference that here no paragraph names the language at all.
- Both components also carry English text of their own (the heading "Where would you like to begin?", the sentence "Choose a starting point or write your own message below"). That is the app's interface, which is in English everywhere, and not a prompt.

## What was planned

1. **The four messages are written by hand in Brazilian Portuguese,** the same four requests in the same order, for a Journey whose kept language is `pt-BR`, in the register of the Navigator's own words, not as a literal translation. The English ones stay for English.
2. **Another kept language gets the English message with one short sentence naming the language,** as "Start and set up" does and as CR343 plans for the canvas prompts, so the agent is told without a paragraph about it.
3. **A Journey with no kept language keeps today's English message,** unchanged.
4. **The list becomes a function of the language** (the labels as they are, the messages by language), used by both places, so the arrival surface and the empty conversation cannot differ. The components receive the Journey's language from the same place the canvas surface does (`keptJourneyLanguage`).
5. **The Portuguese texts are shown to the Navigator before they are built,** as DS-003 did, and the tests pin them.
6. **To be built in one pass with CR343,** which has the same shape (a pure composer per language, a test that pins the Portuguese) and the same appendix of approved texts.

## Decisions for the Navigator

- **The buttons' labels.** Recommended: they stay in English, with the rest of the app's interface. The request is about the prompts; a label in Portuguese in an interface that is in English everywhere would be the only localized word on the screen. If the Navigator wants the labels in the Journey's language too, they follow the same function and cost nothing extra to build.
- **Prompts the app sends to the agent without the Composer** (the title suggestion, the learning step, the doorman) are not placed in the Composer and are not part of this CR. Whether they should follow the language is a different question.
- **The held messages** (the fourth row) are the person's own words and are left alone.

## Decided on 2026-12-07

- The four messages in Portuguese are approved by the Navigator: "Resuma o estado atual desta Journey e aponte o próximo passo mais importante."; "Ajude-me a explorar a principal tensão desta Journey antes de eu decidir o que fazer."; "Revise o que já foi realizado e o que agora precisa de continuidade."; "Quero pensar em voz alta sobre esta Journey. Ajude-me a clarear o fio, sem correr para uma conclusão."
- The labels of the buttons stay in English, with the rest of the interface.

## Built

The approved texts are pinned whole by tests written first and seen failing: `src/tests/cr346ConversationStarters.test.ts`. `src/domain/journeyConversationStarters.ts` is a function of the Journey's language, used by the arrival surface and by the empty conversation, which now receive `language` from `App.tsx`; labels in English, messages in Portuguese for `pt-BR`, English for English and for no kept language, English plus a sentence naming the language for any other. Not seen running: the proof is the Navigator's, in the dev app, and for CR343 includes how the block bars and state marks render.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app; I have not looked at the arrival surface in a Portuguese Journey, only read the list and its two users.

## Falsifier

In a Journey whose language is Brazilian Portuguese, start a conversation and press each of the four buttons: the message that lands in the Composer is in Portuguese and says what the English one says. Do it in the arrival surface and in an empty Desktop conversation: the same four messages. In an English Journey they are the English ones. In a Journey whose kept language is Spanish, each is the English message with a sentence that names Spanish. Nothing is sent by pressing a button. If a button in a Portuguese Journey still puts English in the Composer, or the two places differ, this CR reopens.

## Validation

The Navigator tested it in the dev app and reported, on 2026-12-07: "tested", and asked to close it. The steps he took one by one, and what he saw of the block bars and state marks, were not reported, so none is claimed. The suite on the merged result: 453 files, 3858 tests passed, 10 skipped.

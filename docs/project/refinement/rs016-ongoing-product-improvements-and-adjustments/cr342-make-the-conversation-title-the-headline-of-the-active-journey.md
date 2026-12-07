[< RS016](index.md)

# CR342: Make the Conversation's Title the Headline of the Active Journey

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `795cffcf` (code `04acfa71`), together with its associated CR; no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, as the second of two requests: "Let's review the layout at the top of the active Journey. Today the conversation's title is very subtle; it should be what stands out most. Remove the label 'Desktop Conversation'."

## Friction

**Read from the code, not yet observed running.**

The header of the active Journey (`src/app/App.tsx`, `chat-header`, `active-journey-heading`) stacks, from the top:

1. a small eyebrow, "Active journey";
2. the Journey's name as the `h1`, with the agent's status beside it;
3. the Journey's working folder, when there is one;
4. and, when a conversation of the Desktop kind is open and has messages, a line `active-conversation-context`: the label "Desktop Conversation" and the conversation's title.

The weights are the other way round from what the person is working in. The title is `0.78rem`, weight 540, in the muted text colour, under the Journey's name which is the `h1`; the label before it is `0.61rem`, uppercase, spaced, in the accent colour, so the eye lands on the label and not on the title (`src/styles/app.css`, `.active-conversation-context`). The label also says what every conversation of that kind is, which the person already knows; it tells nothing about this one.

## What was planned

1. **Remove the visible label "Desktop Conversation".** The accessible name of the block (`aria-label="Active Desktop Conversation: <title>"`) stays, so a screen reader still says what it is.
2. **The conversation's title becomes the strongest line of the header** when a conversation is open: larger and heavier than the Journey's name is today, in the full text colour.
3. **The Journey's name steps down to the line that places the conversation** and is no longer the `h1` while a conversation is open: it is what tells the person which Journey they are in. The page still has one headline, the conversation's title.
4. **With no conversation open** (the Journey's own conversation, or a conversation with no messages yet), the header is what it is today: the Journey's name is the headline.
5. The working folder, the status indicator and the actions at the right of the header keep their places.

The exact sizes, whether the eyebrow "Active journey" still earns its line, and where the status indicator sits are visual decisions that are best made with the screen in front of the Navigator; the first version is built, shown in the dev app, and adjusted in iterations, as CR260 was.

## Wireframe (2026-12-07)

[cr342-wireframe.png](cr342-wireframe.png): the header as it is today, taken from the Navigator's screenshot of that day, and the proposal in four states (conversation idle, conversation working, a long title in a narrow window, and no conversation open, which stays as today). It is a sketch, not the app: the Journey's icon is drawn as a placeholder and the sizes are the first guess, to be adjusted on screen. What it shows: "ACTIVE JOURNEY" and "DESKTOP CONVERSATION" gone; one small line with the Journey's name and its folder; the conversation's title as the headline with the status beside it; icon, actions and tabs in their places.

## Built (first version)

`ActiveJourneyHeading` (`src/app/ActiveJourneyHeading.tsx`) draws the header's heading: with a conversation open (either kind) its title is the `h1` (1.85rem, weight 650, full text colour) with the status beside it and the accessible name "Active Desktop Conversation: title" or "Active Mirror Conversation: title"; above it one small line with the Journey's name in the secondary colour (`--accent`, `--light-accent` in the light themes) and the folder quiet beside it, without the words Working in. The eyebrow Active journey and the label Desktop Conversation are gone then; with no conversation open the header is as it was. The compact layout puts the title first on its one line. Structure tests, written first and seen failing, in `src/tests/cr342ActiveJourneyHeading.test.tsx`; the looks are for the Navigator's eye in the dev app, and the first version is expected to be adjusted.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app, and no mock-up was drawn.
- **Not decided:** what a Mirror history conversation shows. Today the line appears only for the Desktop kind, so a Mirror conversation shows the Journey's name alone; this CR does not change that, and whether it should is a separate question.
- Not decided: a very long title. The title is cut with an ellipsis today and carries its full text as a tooltip; the larger size makes the cut come sooner, and whether it should wrap to two lines is for the screen to say.

## Falsifier

Open a conversation of the Desktop kind that has messages: its title is the largest, strongest text of the header, the words "Desktop Conversation" are nowhere on screen, and the Journey's name is still there and still readable as the place. Open the Journey's own conversation: the header is as before. A screen reader still announces the active conversation by its title. Resize the window narrow: the title is cut with an ellipsis and the actions on the right stay in reach. If the label is still visible, or the title is still the quietest line, this CR reopens.

## Validation

The Navigator tried it in the dev app and reported, on 2026-12-07: "I validate CR341 and CR342: close them". No adjustment was asked for, and what he saw step by step was not reported, so none is claimed. The suite on the merged result: 455 files, 3875 tests passed, 10 skipped.

[< RS034](index.md)

# CR439: The First Screen Shows Only the Start Button

**Status:** captured 2026-12-29; nothing built
**Difficulty (estimated):** medium: the sidebar's visibility, a way out to Settings and to switching Mirrors, and the appearance of the sidebar during the first turn
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-29, after validating CR404 and CR420: a new Mirror's first window shows the sidebar, and a person may explore it before pressing **Comece agora**, where the create actions (**+ New Journey**, **New persona**, a new conversation) lead to blank forms without guidance.
**Manual:** the first-run page of the guide and its Portuguese pair, in the commit that builds it, since the screen is what the person sees.

## Friction

A new Mirror opens with the whole sidebar in view. Its tabs and buttons invite exploring before the person has started, and the create actions take them to blank forms with no guide. The Navigator proposed hiding the sidebar until the start.

## What Is Wanted

- While the Mirror is in its first state, the sidebar is hidden and the window shows one start screen with the button **Comece agora**.
- The first state is deduced, not stored: the Mirror was made by the app, My Mirror is its only Journey, and its conversation has no message yet. No flag is written.
- When the first message is sent, the sidebar appears at once, during the turn, and never hides again for that Mirror.
- The start screen keeps a way out to Settings and to switching Mirrors, so a person who opened a Mirror to switch is not trapped.
- The sidebar's appearance does not push the conversation aside while the answer arrives: a soft entrance.
- A Mirror that was adopted, or already used, or that has a second Journey or persona, opens as it does today.

## Decided Earlier

- Hide, not disable, the sidebar; the create actions are not reached from the start screen.
- No flag: if the app is closed during the first turn, the person comes back to the right state.
- If the first message does not reach the conversation, the person stays on the start screen with a retry, not on an empty sidebar.

## Verify Before Building

- Where Settings and switching Mirrors live today, so the way out keeps both.
- That the first state can be deduced from data the app already reads (the Mirror's origin, the Journey list, the conversation's messages), with no new store.
- The exact text of the start screen, in English and Brazilian Portuguese, after the Navigator's review.

## Acceptance

To be written once the scope is confirmed in the Turn 3 walk. Tests first.

## Falsifier

A person who has not yet pressed **Comece agora** can reach the create actions, or a person with an adopted or used Mirror loses the sidebar.

## Not Done

- Everything: nothing is built.

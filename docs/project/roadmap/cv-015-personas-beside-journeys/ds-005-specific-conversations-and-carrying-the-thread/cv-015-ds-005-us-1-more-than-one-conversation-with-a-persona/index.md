[< Parent](../index.md)

# CV-015.DS-005.US-1 - More Than One Conversation With a Persona

**Status:** ✅ Done: validated on 2026-12-23 and merged as `2abe8895`. Built: on 2026-12-22 on the app's side: `f6b315f6`, with the holder check in `8edb9c4e`; creating and deleting wait for TS-1 (C10a, C10b) in the dev pin
**Type:** User Story

---

## User Story

In order to keep separate threads with a Role without losing its continuous conversation,
As the Navigator,
I want to open, name and delete conversations of my own with a persona, under its row,
So that I work with a persona as I work in a Journey.

## Outcome

The persona's row in the Personas tab gains the Journey's disclosure; under it, ＋ New conversation and the persona's
specific conversations (D1). A specific conversation is a Desktop conversation of the persona's subject key, at its desk,
held to it in the Mirror (D2); opened, the place shows its title as the heading with the persona's name above. Rename
rewrites the app's catalog; Delete takes the Journey's confirmation and goes to the Core by persona, behind its backup (D3,
C10a). The continuous conversation stays the row. The manual's first question and its Portuguese pair.

## Acceptance Behavior

```text
Given the Strategist's row
When the Navigator opens its disclosure and clicks ＋
Then Conversation 2 opens in the Strategist's place, and a turn there runs at the desk as the Strategist

Given Conversation 2
When the Navigator renames it, then deletes it and confirms
Then the new name shows under the row; after the deletion it is gone, with the Core's backup taken

Given the Strategist working in its continuous conversation
When the Navigator tries to delete Conversation 2
Then the Journey's words say it is in motion
```

## Scope

- The disclosure, the list and ＋ for a persona row; opening a specific conversation in the place.
- Lifting DS-001's creation fence; deletion by persona.
- The manual's first question and its pair.

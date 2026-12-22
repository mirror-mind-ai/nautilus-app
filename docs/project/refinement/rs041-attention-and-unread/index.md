[< Refinement Workbench](../index.md)

# RS041 - Attention and Unread

**Status:** active, three CRs captured and nothing built

## Framing

Opened on 2026-12-19 by the Navigator, who loses pending topics he does not want to handle at the moment because the app does not say what is unread: per conversation, per Journey, and kept when Nautilus is closed. Today only a five-second "Ready" of a finished turn exists, in memory for the session. The three CRs are in order: the mark on a conversation (CR398), the sum on a Journey (CR399), and the mark by hand for what is pending on purpose (CR400). The Navigator chose to take the decisions below when the CRs are implemented, not now.

## Decisions Pending

Taken when the CRs are planned; each CR says which ones it needs.

| Decision | Needed by |
|----------|-----------|
| What counts as read: opening, being visible for some time, or reaching the end | CR398, CR399 |
| Whether a turn that ends while the person is elsewhere is unread | CR398 |
| Where the mark is kept: the device first, or Mirror (a Core change with its own authorization) | CR398, CR400 |
| Whether the Journey shows a count or a mark, and whether a collapsed Journey adds its conversations | CR399 |
| Whether the manual mark is the same state as unread, and when it clears | CR400 |

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 398 | [CR398](cr398-keep-an-unread-mark-on-each-conversation.md): Keep an Unread Mark on Each Conversation | captured | three decisions pending |
| 399 | [CR399](cr399-show-how-many-conversations-of-a-journey-are-unread.md): Show How Many Conversations of a Journey Are Unread | captured | after CR398 |
| 400 | [CR400](cr400-mark-a-conversation-as-unread-by-hand.md): Mark a Conversation as Unread by Hand | captured | the part that serves what is pending on purpose |
| 411 | [CR411](cr411-mark-a-draft-in-the-tree.md): Mark a Draft in the Tree | captured | from the user's report, 2026-12-22 |

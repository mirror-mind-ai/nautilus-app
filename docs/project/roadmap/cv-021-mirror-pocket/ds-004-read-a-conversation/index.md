[< CV-021](../index.md)

# CV-021.DS-004 - Read a Conversation

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator.

## Outcome

`GET /pocket/api/v1/subjects/{kind}/{id}/conversation?after=<cursor>&limit=<n>`, where kind is `journey` or `persona`. Returns `{ entries: [{ id, role, text, createdAt }], nextCursor, running }`, oldest first from the cursor; without a cursor, the last n messages. The phone screen shows the Conversation with scrolling and loads older pages. Tool calls, reasoning and attachments show as a short line or are omitted; this is proposed and is confirmed with the Navigator here.

## Acceptance

- Tapping a subject shows the same messages, in the same order, as the window for that subject.
- Older messages load one page at a time when scrolling up.
- Works for a persona and for a Journey.
- Study question 2 is answered before the persona path is built; if personas use other commands, they are listed here.

## Tests

Rust tests for pagination and the cursor. Vitest for the Conversation screen.

## Manual

The phone shows Conversations, which are new. No change to the desktop app beyond the server.

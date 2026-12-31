[< CV-021](../index.md)

# CV-021.DS-004 - Read a Conversation

**Status:** 🔄 Opened 2026-12-31, after DS-003 was closed. Design only; nothing is built.

## Outcome

`GET /pocket/api/v1/subjects/{kind}/{id}/conversation?after=<cursor>&limit=<n>`, where kind is `journey` or `persona`. Returns `{ entries: [{ id, role, text, createdAt }], nextCursor, running }`, oldest first from the cursor; without a cursor, the last n messages. The phone screen shows the Conversation with scrolling and loads older pages. Tool calls, reasoning and attachments show as a short line or are omitted; this is proposed and is confirmed with the Navigator here.

## Paging (the Navigator, 2026-12-31)

The phone opens a Conversation at its **end**, the last messages, as a messaging app does, and loads **older** messages when the person scrolls up. So the first request has no cursor and returns the last page; a request with `before=<cursor>` returns the page before it. This replaces the `after` cursor above: a phone reads backwards from the end. The cursor is an opaque string of the Door's, never a position the phone computes. A page is about 30 messages (to be set when built). The screen keeps its place when an older page arrives, and reads the end again when the person comes back to the app, so a turn that settled meanwhile is there.

## Acceptance

- Tapping a subject shows the same messages, in the same order, as the window for that subject.
- Older messages load one page at a time when scrolling up.
- Works for a persona and for a Journey.
- Study question 2 is answered before the persona path is built; if personas use other commands, they are listed here.

## Tests

Rust tests for pagination and the cursor. Vitest for the Conversation screen.

## Manual

The phone shows Conversations, which are new. No change to the desktop app beyond the server.

[< CV-021](../index.md)

# CV-021.DS-005 - Send a Turn

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator.

## Outcome

`POST /pocket/api/v1/subjects/{kind}/{id}/messages` with `{ clientMessageId, text }`. Answers `202 { runId }`. If the subject has a running turn, `409 { error: "busy" }` and nothing is sent; the phone keeps the typed text. If the device is read-only, `403 { error: "read_only" }`. The same `clientMessageId` twice gives one turn and the same answer. The write is relayed to the window and runs through the same path as sending in the window (`submitComposerMessage` in `App.tsx`), so settlement happens as it does today; the window returns the result to the server. Whether this relay is the right shape depends on DS-001's recommendation, which this story records before it starts.

## Acceptance

- Only a write-permission device sends; others get 403.
- The turn runs in the window and appears there.
- Settlement completes: the projection is saved and the message reaches the Mirror conversation of the test home, checked by reading that home's conversations.
- The same `clientMessageId` sent twice produces one turn.
- A busy subject answers busy and keeps the text on the phone.
- The phone shows the running state and, when the turn ends, reloads the Conversation.

## Tests

Rust tests for idempotency and busy handling. Vitest for the composer. A settlement check against the test home.

## Manual

No new user-visible surface in the desktop app beyond the turn already visible there.

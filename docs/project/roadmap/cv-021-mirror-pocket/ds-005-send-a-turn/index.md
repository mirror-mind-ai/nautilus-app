[< CV-021](../index.md)

# CV-021.DS-005 - Send a Turn

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator. Carries the decision on long turns below.

## Outcome

`POST /pocket/api/v1/subjects/{kind}/{id}/messages` with `{ clientMessageId, text }`. Answers `202 { runId }`. If the subject has a running turn, `409 { error: "busy" }` and nothing is sent; the phone keeps the typed text. If the device is read-only, `403 { error: "read_only" }`. The same `clientMessageId` twice gives one turn and the same answer. The write is relayed to the window and runs through the same path as sending in the window (`submitComposerMessage` in `App.tsx`), so settlement happens as it does today; the window returns the result to the server. Whether this relay is the right shape depends on DS-001's recommendation, which this story records before it starts.

## Decision on long turns (the Navigator, 2026-12-31)

The study measured turns of five minutes with the window hidden, minimized and the screen off, and they settled. Whether a longer turn is suspended is not measured and will not be: the exact minute matters less than the fact that macOS can change the rule, so the Pocket assumes the window may stop and defends against it.

- **The message is recorded before it is relayed.** The Door writes the message, with its `clientMessageId`, to a durable record on the computer before handing it to the window. A window that is suspended, closed or slow finds it when it runs again; nothing waits only in the phone or only in the window's memory. The same id still gives one turn.
- **The phone says only what is known.** After the `202` the state is **sent** until the window reports the turn started, then **running**, then **settled**. If the window has not reported for longer than a stated delay (to be set when built), the phone says **waiting for the computer's window** and keeps the text. It never shows a stalled turn as running.
- **`backgroundThrottling` is the lever, not part of this story.** If a stall is ever seen in use, the correction is to disable background throttling for the window (macOS 14 or later), decided with the Navigator at that time. It is not turned on now.

## Acceptance


- A message sent while the window is not answering is still found and run when the window answers, once, and the phone showed **sent** or **waiting for the computer's window** meanwhile, never **running**.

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

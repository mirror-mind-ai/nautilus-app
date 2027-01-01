[< CV-021](../index.md)

# CV-021.DS-006 - Follow the Turn

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator. Carries the decision on long turns below.

## Outcome

`GET /pocket/api/v1/subjects/{kind}/{id}/events`, a server-sent event stream with `turn_started`, `text_delta`, `turn_settled`, `turn_failed` and `turn_cancelled`. Each event has an id; a client that drops resumes with `Last-Event-ID`. The phone reads the stream with `fetch` and a stream reader, not `EventSource`, because `EventSource` cannot send the Authorization header. Per the study, the server relays events of turns started in the window; if the study says that is not possible, only turns started from the phone are followed and the Navigator is told.

## Decision on long turns (the Navigator, 2026-12-31)

The study measured turns of five minutes with the window hidden, minimized and the screen off, and they settled. Whether a longer turn is suspended is not measured and will not be: the exact minute matters less than the fact that macOS can change the rule, so the Pocket assumes the window may stop and defends against it.

- **The stream carries a sign of life.** Besides the turn's events, the Door sends a periodic heartbeat that says when the window last reported. A silence longer than a stated delay (to be set when built) makes the phone say **waiting for the computer's window**, with the last text it holds, and not a running turn that has simply gone quiet.
- **Resuming is the recovery.** When the window answers again its events continue from the last id, and the phone resumes without duplicating text, as already required.
- **`backgroundThrottling` is the lever**, as in DS-005: not turned on now, and decided with the Navigator only if a stall is seen in use.

## Acceptance


- Text appears on the phone while the turn runs.
- After a dropped connection the phone resumes from the last event without duplicating text.
- If the study allowed it, a turn started in the window is followed too.

## Tests

Rust tests for event ids and resume. Vitest for the stream reader and the resume.

## Manual

No change to what a person sees in the desktop app.

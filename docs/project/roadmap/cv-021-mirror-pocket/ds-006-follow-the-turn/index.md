[< CV-021](../index.md)

# CV-021.DS-006 - Follow the Turn

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator.

## Outcome

`GET /pocket/api/v1/subjects/{kind}/{id}/events`, a server-sent event stream with `turn_started`, `text_delta`, `turn_settled`, `turn_failed` and `turn_cancelled`. Each event has an id; a client that drops resumes with `Last-Event-ID`. The phone reads the stream with `fetch` and a stream reader, not `EventSource`, because `EventSource` cannot send the Authorization header. Per the study, the server relays events of turns started in the window; if the study says that is not possible, only turns started from the phone are followed and the Navigator is told.

## Acceptance

- Text appears on the phone while the turn runs.
- After a dropped connection the phone resumes from the last event without duplicating text.
- If the study allowed it, a turn started in the window is followed too.

## Tests

Rust tests for event ids and resume. Vitest for the stream reader and the resume.

## Manual

No change to what a person sees in the desktop app.

[< CV-021](../index.md)

# CV-021.DS-007 - Cancel the Turn

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator.

## Outcome

`POST /pocket/api/v1/runs/{runId}/cancel`: `202` when the cancel was requested, `404` if the run does not exist, `409` if it already ended. The cancel goes through the same path as the window's cancel, including recording the interrupted state. The phone asks for confirmation before sending. Open question to resolve before building: whether cancelling is safe at any point of a turn, for example during a file write by the agent. Investigate it and take the answer to the Navigator first.

## Acceptance

- The cancel reaches the same path as the window's cancel and records the interrupted state.
- Cancelling a finished turn shows a short message and no error.
- The phone asks for confirmation first.
- The open question is answered in writing before the build starts.

## Tests

Rust tests for 202, 404 and 409. Vitest for the confirmation.

## Manual

No change to what a person sees in the desktop app beyond the existing cancel.

[< CV-021](../index.md)

# CV-021.DS-002 - The Subject List

**Status:** ⬜ Not started. Starts after the previous story is validated by the Navigator.

## Outcome

On the development channel, pointed at a test home, the phone opens the Mirror Pocket client and sees the Journeys and personas of that home, with a mark on those with a running turn. The route is `GET /pocket/api/v1/subjects`, returning `{ journeys: [{ id, name, running }], personas: [{ id, name, running }] }`. Only that route exists, and the server listens only on `127.0.0.1` on a fixed port recorded in this story once chosen.

## Acceptance

- The phone shows the list from the test home with running marks.
- A build of the user channel does not start the server (`RuntimeChannel::Development` only), checked by a test and by `lsof` on that port.
- The server refuses any address other than loopback.
- This story is not released alone; it travels with DS-003.

## Tests

Rust unit tests: serialisation of the list, refusal to start outside the development channel. Vitest: the list screen.

## Manual

No change to what a person sees in a user build. The manual is not touched by this story.

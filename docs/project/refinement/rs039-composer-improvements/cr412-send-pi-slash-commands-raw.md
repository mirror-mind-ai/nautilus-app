[< RS039](index.md)

# CR412: Send Pi Slash Commands Without the Journey Header

**Status:** captured 2026-12-22; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.

## Friction

A message that starts with a command registered by a Pi extension (such as /name) does not run in Nautilus: the app puts its "Journey authority" header in front of it, so Pi does not see a command. The person uses extensions to open the last answer in HTML and to comment on parts of a message, and avoids skills to save tokens.

## Read Before Capturing (2026-12-22), Not Run

The header is added by the app before the message goes to the Pi host (see the Journey authority block of every turn). Whether Pi recognises a command only at the start of the message was not verified in this build. Not run.

## What Is Wanted

A message starting with `/` is sent as typed, without the header, and runs as a command. The trade-off is named: that turn does not carry the Journey's context. The app tells the person so when it sends a raw command.

## Verify Before Building

Whether Pi 1.4.0 runs an extension command only when it is the first thing in the message. Whether a raw command can carry the Journey id another way. Whether the Navigator wants the warning, or a refusal, for a command sent without the context.

## Acceptance

A message starting with `/name` reaches Pi as typed and the extension runs; a normal message still gets the header; the warning shows for a raw command.

## Falsifier

A registered command still shows the header, or a message that is not a command loses the header.

## Not Done

- Everything: nothing is built.

[< RS036](index.md)

# CR417: Warn When the Pi Transport Hides Usage

**Status:** captured 2026-12-22; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.

## Friction

Settings › Advanced has the usage line, but when Pi uses the sse transport the line never appears, with no explanation. The reporter found that switching to websocket made it appear.

## Read Before Capturing (2026-12-22), Not Run

The usage extension reads usage from response headers and the Codex stream (mirror-host/usage-limits.mjs, PR #52 says SSE gives no usage reading). Whether the PR says so exactly was not confirmed. Not run.

## What Is Wanted

When the usage line is on and the transport is sse, the setting says that usage cannot be read on this transport and that websocket shows it. It does not change the transport itself.

## Verify Before Building

Where the transport is set and read, and whether the app can tell which transport a Pi session uses. The exact wording of the PR's note.

## Acceptance

With sse, the setting shows the explanation; with websocket, nothing new appears; the transport is never changed by the app.

## Falsifier

The transport is changed without the person's word, or the explanation shows with a transport that does give usage.

## Not Done

- Everything: nothing is built.

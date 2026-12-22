[< RS044](index.md)

# CR416: Say When an Update Did Not Finish

**Status:** captured 2026-12-22; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.

## Friction

The person updated from alpha.41 to alpha.42, and the app reopened on alpha.41, even after closing and opening again. Only the second attempt installed alpha.42. Nothing said the first one had not finished.

## Read Before Capturing (2026-12-22), Not Run

The release guide says the silent installer can skip a file without a word. Whether that happened here or the app reopened an older copy was not established. Not run.

## What Is Wanted

When the version after an update is not the one offered, the app says so once, names the version it expected and the one it found, and offers to try again. It does not install again on its own.

## Verify Before Building

Which installer step can skip a file on each platform. Whether the app can read its own version at start and compare it with the one it installed.

## Acceptance

An update that does not finish is named on the next start with both versions; no update runs without the person's word.

## Falsifier

A stale version is shown as current, or a second install starts without asking.

## Not Done

- Everything: nothing is built.

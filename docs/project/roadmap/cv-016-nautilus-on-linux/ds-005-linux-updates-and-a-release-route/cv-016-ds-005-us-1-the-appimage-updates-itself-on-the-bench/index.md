[< Parent](../index.md)

# CV-016.DS-005.US-1 - The AppImage Updates Itself on the Bench

**Status:** 🔵 In progress. Opened by [CR354](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr354-update-the-appimage-in-place-on-the-bench.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want an installed AppImage to be offered a newer version, install it and come back as that version,
So that I see the self update of the bar of basic use work on Linux before any release.

## Outcome

A rehearsal build of version N+1, signed with a throwaway key, is served by a local server; a rehearsal build of N, started from its AppImage, is offered the update, installs it over its own file, restarts from the new file, shows N+1, and has its Mirror, Journeys and conversation. The rehearsal builds differ from the shipped one only in the updater's endpoint and key, and a test pins that.

## Acceptance Behavior

```text
Given a rehearsal AppImage of version N installed in a folder the person can write
When a local server offers N+1 signed with the rehearsal key and the person accepts
Then the file is replaced in place, the app restarts from it as N+1,
  and the Mirror, the Journeys and the conversation are there
```

## Tests First

- A test that the rehearsal overlay differs from the user channel's updater config only in the endpoint and the public key, and that no real key is read.
- Otherwise the story is the Navigator's observation, step by step (P1, P2, P3 of the plan, and P6 for `--appimage-extract-and-run`).

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The updater replaces the file `APPIMAGE` names and `relaunch()` restarts that path, so the new version should start from the new file; the bench confirms it.
- The old mount may stay until the old process leaves; a child of the old app still running from it would be seen in `ps`.
- Whether the update works in `--appimage-extract-and-run` is not known.

## Out Of Scope

- The real endpoint, the real key and any publication; the refusals (US-2).

## Validation

The Navigator's observation, with the file's digest before and after and the version shown.

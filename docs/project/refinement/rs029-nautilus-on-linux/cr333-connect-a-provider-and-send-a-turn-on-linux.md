[< RS029](index.md)

# CR333: Connect a Provider and Send a Turn on Linux

**Status:** in_progress 2026-12-05; the expectations are written, the Navigator's run on the bench is next
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.US-2.

## Friction

The story and its reasons are in [CV-016.DS-002.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-us-2-connect-a-provider-and-send-a-turn/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was found before the run

The main screen is behind a connected provider, so this CR also carries the look at the sidebar, the tree, the composer and the surfaces DS-001.TS-4 could not reach; the expectations (P4, P7, P9 to P14) are in the story. The change of [CR334](cr334-draw-the-provider-dropdown-itself-on-webkitgtk.md) is applied on the bench first, so the provider dropdown can be read.

## Not Done

Nothing has run yet. No code is expected to change in this CR unless the run finds a failure that a test can pin.

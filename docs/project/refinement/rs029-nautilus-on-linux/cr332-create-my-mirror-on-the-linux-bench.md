[< RS029](index.md)

# CR332: Create My Mirror on the Linux Bench

**Status:** in_progress 2026-12-05; the expectations are written, the Navigator's run on the bench is next
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.US-1.

## Friction

The story and its reasons are in [CV-016.DS-002.US-1](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-us-1-create-my-mirror-on-the-bench/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was found before the run

Reading the setup gate in `src/app/App.tsx` (lines 7228 to 7290) shows the order of the first run: create the home, install Pi, **connect a model provider**, an optional OpenRouter key, and only then the main screen. The provider step offers `Continue` only once a provider is connected (`ProviderConnectStep.tsx:132`). So the sidebar, the Journey tree and the composer, which US-1 was to show, are **behind a connected provider**. US-1 can reach the provider step; the main screen waits for US-2. The expectations in the story say so.

## Not Done

Nothing has run yet. No code is expected to change in this CR unless the run finds a failure that a test can pin.

## Falsifier

The story's acceptance behavior, observed as written there.

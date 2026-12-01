[< Parent](../index.md)

# CV-017.DS-002.US-1 - Read the Briefing and What the Check Found

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 (validation accepted; debt review deferred, five items).

Built on 2026-11-30 (`0e233310` and `7b7bfc55` on `cv-017-journeys-ready-to-work-in`); waits for the
Navigator's validation of the Delivery Story.
**Type:** User Story

---

## User Story

As a person who works in a Journey,
I want to read its briefing and what the check found in the same panel,
So that I see whether it is whole without being asked to approve anything.

## Outcome

Under the Journey Briefing panel's title, a few quiet lines: the sections there, the ones not written
yet, whether the app's Language and Working Agreement are as it writes them (or which one is not, or that
there are none), the language, and, above 12,000 characters, one line saying the briefing is long and
that every turn receives all of it. Nothing in it can be pressed. A briefing the app never wrote is
described, not offered a change (DS-006). The lines use `--ui-muted`, so they follow the light themes.

## Acceptance Behavior

```text
Given a Journey created in the dev app
When the person opens its Journey Briefing panel
Then they read that Agentic Field and Trails are not written yet,
  that the Language and Working Agreement sections are as the app writes them, and the language

Given a briefing that is still loading, failed to load, or is empty
When the panel shows
Then no findings are shown
```

## Validation

`src/tests/cv017Ds002Us1BriefingCheckInThePanel.test.tsx`, 9 tests. Seen rendered in the dark and
daylight themes on 2026-11-30.

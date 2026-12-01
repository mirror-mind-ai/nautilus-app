[< Parent](../index.md)

# CV-017.DS-004.TS-2 - The Journey's Level

**Status:** 🔵 In progress

Built on 2026-12-01 on the CV-017 branch (`1caccccf`); the suites are green ([test guide](../test-guide.md)). Waits for the Navigator's validation in the dev app.
**Type:** Technical Story

---

## Technical Story

In order to say how far a Journey is from ready, and to offer the setup only where it belongs,
As the app,
I want to read a Journey's level and whether the app set it up from what I already read,
So that the surface, the card and the panel agree.

## Outcome

A pure module, `src/domain/journeyLevel.ts`. `journeyLevel` takes the registered folder, the folder
preview, the description and the briefing check, and gives `not_ready`, `ready_to_talk` or `complete`
with what is had and what is missing. Ready to talk: a registered folder the turn can use and a
description. Complete: ready to talk, and the check finds the six sections with the app's two as written
([the plan](../plan.md), Decision 2). `setUpByTheApp` says whether the briefing carries the app's
Working Agreement section, as written or changed (Decision 1). The icon and the canvas are invitations
and hold nothing back.

## Acceptance Behavior

```text
Given a Journey with no registered folder, or one with a note, or an empty description
When its level is read
Then it is not ready to talk, and the missing piece is named

Given a usable folder, a description and a briefing without Agentic Field and Trails
When its level is read
Then it is ready to talk, with Agentic Field and Trails not written yet

Given the six sections and the app's two as written
When its level is read
Then it is complete, whatever the briefing's size

Given a briefing with no section from the app
When the app asks whether it set the Journey up
Then the answer is no
```

## Validation

A vitest file over the pure module. In the dev app, the card and the panel's line.

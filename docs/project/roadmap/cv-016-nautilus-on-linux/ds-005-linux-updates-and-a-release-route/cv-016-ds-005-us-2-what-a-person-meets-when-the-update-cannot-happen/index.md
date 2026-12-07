[< Parent](../index.md)

# CV-016.DS-005.US-2 - What a Person Meets When the Update Cannot Happen

**Status:** 🔵 In progress. Opened by [CR355](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr355-see-the-refusals-of-the-linux-update.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to see the update refused for the reasons it can be refused,
So that a person is told what happened and the AppImage they have still starts.

## Outcome

On the bench: an update signed by another key, an AppImage in a folder the person cannot write, and an interrupted download each end with the old AppImage intact and starting, and what the app says is written down, with whether a person could act on it.

## Acceptance Behavior

```text
Given an AppImage that cannot be updated for one of the three reasons
When the update is accepted
Then the app says why in words a person can act on, and the old AppImage is intact and starts
```

## Tests First

- No automated test unless the run finds a message the code can pin; then a test first, as in the earlier user stories.
- The observations are P4 and P5 of the plan.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- A signature of another key is refused by the plugin before anything is written.
- A folder the person cannot write fails at the replacement; the old file is moved back or never moved.
- What the app shows for each is not known; it is the point of the story.

## Out Of Scope

- Fixing a message that is unclear: it becomes its own CR.

## Validation

The Navigator's observation, with the exact text each refusal shows.

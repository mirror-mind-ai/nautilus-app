[< Parent](../index.md)

# CV-016.DS-003.US-4 - Come Back to My Work

**Status:** 🟡 Planned. Opened by [CR340](../../../../refinement/rs030-nautilus-on-linux-the-shell/cr340-come-back-to-my-work-on-linux.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want the Journey and its conversation to be there when I start the app again,
So that I can work on Linux as I do on the Mac.

## Outcome

After closing and starting the app again the Journey and its conversation are there, and the agentic field, the canvas and a second Journey read as on the Mac.

## Acceptance Behavior

```text
Given a Journey with a conversation and the app closed (US-1)
When the Navigator starts the app again
Then the Journey, its conversation and its agentic field are there,
  and a second Journey with a folder, a canvas and a turn works too
```

## Tests First

- There is no automated test: it is the Navigator's observation.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The conversation and the home live under `~/bench-home/` and are read again; nothing about them is platform-specific.
- The agentic field and the canvas read files of the Journey folder; what may differ is only how a path is shown.

## Out Of Scope

- Self update and the bundle (DS-004, DS-005).

## Validation

The Navigator's observation, step by step.

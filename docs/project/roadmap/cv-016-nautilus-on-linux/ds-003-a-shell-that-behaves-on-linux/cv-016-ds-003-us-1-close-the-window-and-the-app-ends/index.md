[< Parent](../index.md)

# CV-016.DS-003.US-1 - Close the Window and the App Ends

**Status:** 🟡 Planned. Opened by [CR337](../../../../refinement/rs030-nautilus-on-linux-the-shell/cr337-close-the-window-and-the-app-ends-on-the-bench.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want closing the Nautilus window on Linux to end the app,
So that I never find a process running with no window.

## Outcome

On the bench, closing the window ends the process, and with a turn running the window asks before ending it.

## Acceptance Behavior

```text
Given TS-1 on the bench and a turn in progress in a Journey
When the Navigator closes the window
Then the window asks before ending the agent's work, and after confirming no `nautilus` or `pi` process is left in `ps`;
  with nothing running the window closes and the process ends at once
```

## Tests First

- There is no automated test: it is the Navigator's observation, with `ps` before and after.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The process ends, since TS-1 makes closing quit and the quit path already stops the Pi children (`shutdown_pi_invocations`).
- What may fail: a Pi child left behind when the window is closed during a turn, which would be a finding with the quit flow as its owner.

## Out Of Scope

- Where the app is closed from the title bar or the window menu are the same route; a signal kill is not looked at.

## Validation

The Navigator's observation with `ps`.

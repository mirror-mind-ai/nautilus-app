[< Parent](../index.md)

# CV-016.DS-001.TS-3 - The Source App Starts on the Bench

**Status:** 🟡 Candidate
**Type:** Technical Story

---

## Technical Story

In order to know what the source needs from Linux,
As the engineering team,
I want `npm run tauri:dev` run on the bench and every stop recorded where it happens,
So that DS-002 and DS-003 start from observed failures and not from a reading of the code.

## Outcome

A list of what the dev run did, in order, ending at an open window or at a first failure. Each entry
names the message, the file that raised it and the Delivery Story that owns the fix.

## Acceptance Behavior

```text
Given the prerequisites of TS-2 are installed on the bench
When npm run tauri:dev runs from a clean environment, with a home made for the test
Then either a window opens,
  or the run stops, and the first failure is recorded with its message, its file and its owner
  and, if a window opens, what the first-run assistant asks for is recorded as it appears
```

## What the Reading of the Code Predicts

These are predictions to be confirmed or refuted by the run, not findings.

- The dev run uses the repository's materialized host runtime, and the pin knows no `linux-x64`
  (DS-002), so the host may be missing or may come from the wrong platform.
- `scripts/mirror_desktop_channel.mjs` refuses `darwin`-only actions (installing the evaluation
  bundle, the source-built validation launch); `tauri:dev` itself does not appear to be among them.
- Closing the window does not quit on Linux (`close_quits_app`); this is observed here, not changed.

## Scope

- The run, from a clean environment, as the machine policy requires.
- The first-run assistant, observed if it appears.
- A written record of each stop, in this file.

## Out Of Scope

- Any source change to make the run pass. Each failure becomes a CR in the story that owns it, and
  only when the Navigator selects the capability.
- A production Mirror home: the bench has none, and a home is made for the test.
- A packaged build, which is DS-004.

## Validation

Another person can follow the record on a clean clone and meet the same first failure, or the same
open window.

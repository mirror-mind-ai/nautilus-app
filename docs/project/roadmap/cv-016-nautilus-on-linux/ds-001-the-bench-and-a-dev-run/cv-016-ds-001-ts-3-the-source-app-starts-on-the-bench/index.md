[< Parent](../index.md)

# CV-016.DS-001.TS-3 - The Source App Starts on the Bench

**Status:** ✅ Done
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

## Record

### Run 1, 2026-12-05, on the `Linux` VM, in `~/nautilus-app`

Command: `node scripts/mirror_host_pin.mjs materialize`, the step the Mac note requires before the first
`tauri:dev` of a new worktree.

Stop, first failure:

- Message: `Error: unsupported platform linux-x64`
- Raised at: `scripts/mirror_host_pin.mjs:301` (`if (!PLATFORMS.includes(platform)) throw ...`), reached from
  `materializeHost` and `main` (lines 500 and 525). Exit 1.
- Owner: DS-002 (the pin knows only darwin-arm64, darwin-x64 and win-x64).

Prediction 1 of the story ("the pin knows no `linux-x64`") is confirmed. Nothing was changed. The run
stops here, as the plan asks: `tauri:dev` was not run, so the other two predictions (the `darwin`-only
channel script and the window close behaviour) are still unobserved.

### Run 2, 2026-12-05, 13:46 on the VM clock, same clone, host not materialized

Command: `npm run tauri:dev` from a clean environment (`env -i`, a temporary `HOME`, the real `CARGO_HOME`
and `RUSTUP_HOME`, `DISPLAY` and `XAUTHORITY` passed), after run 1 had failed. Source: a screenshot of the
guest's desktop taken by the Navigator.

Result: **a window opened.** The shell compiled (`Finished dev profile`, then `Running target/debug/mirror-desktop`)
and the app showed its first-run screen.

What the window shows:

- Title bar `Nautilus for Mirror Dev`, with the native GTK menu `Edit`, `Window`, `Help` under it.
- The nautilus icon, the label `NAUTILUS FOR MIRROR` and the heading `Create your Mirror`.
- The text: "Your Mirror keeps your Journeys, Conversations and memory in one folder on this computer. Nothing outside it is written."
- Two empty fields: `What should your Mirror call you?` and `Your Mirror name`.
- The line `Your Mirror home will be ~/Mirror Homes/...`.
- Two buttons, `Create my Mirror` and `Create it in another folder...`; and below, `Already have a Mirror home made by Nautilus?` with `Open an existing Mirror home...`.
- Dark theme, text and icon render sharply; nothing visible is cut or missing.

What the terminal shows besides the Rust warnings seen in TS-2: repeated `libEGL warning: DRI3 error: Could not get DRI3 device`,
`egl: failed to create dri2 screen` and `DRI2: failed to create screen` (the VM has no GPU acceleration; the window still
rendered), and a Babel note that it deoptimised `src/app/App.tsx` because it exceeds 500 kB (not Linux's).

Against the predictions:

- Prediction 1 (the pin has no `linux-x64`, the host may be missing): **partly confirmed.** `materialize` refuses
  `linux-x64` (run 1), but the dev run opens the first-run screen without the host. Whether `Create my Mirror` can
  work without it was not tried, and the screen was not clicked through.
- Prediction 2 (`mirror_desktop_channel.mjs` refuses darwin-only actions, `tauri:dev` not among them): **consistent**:
  `tauri:dev` ran. The script's refusals were not exercised.
- Prediction 3 (closing the window does not quit): **not observed yet.**

### Run 2, closing the window

The Navigator clicked the window's close button: the window closed and the process kept running; the terminal did
not return to its prompt, and he ended it with Ctrl+C. Prediction 3 is **confirmed** (`close_quits_app` is true only
for Windows in `src-tauri/src/main.rs`). Owner: DS-003.

### Summary

The dev run opens the first-run screen on Mint without a materialized host; `materialize` itself refuses `linux-x64`
(DS-002). Closing the window leaves the process running (DS-003). The first-run screen was never submitted, so whether
`Create my Mirror` works without a host is unobserved and goes to US-1 or DS-002. The acceptance is met: a window
opened and what the first-run assistant asks for is recorded.

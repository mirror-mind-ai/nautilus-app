[< Parent](../index.md)

# CV-016.DS-003.TS-1 - Closing the Window Quits on Linux

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06. Opened by [CR335](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr335-close-the-window-quits-on-linux.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that closing the window on Linux ends the app as a person expects,
As the engineering team,
I want `close_quits_app` to be true for Linux,
So that the window and the process end together, with the same confirmation Windows already has.

## Outcome

`close_quits_app("linux")` is true, the Rust test that asserted the opposite says so, and the window on Linux asks before ending local agent work, as on Windows.

## Acceptance Behavior

```text
Given the app on Linux
When the Navigator closes the window
Then the window asks, as on Windows, before ending local agent work when there is some,
  and otherwise the process ends; nothing stays running with no window to bring it back
```

## Tests First

- `closing_the_window_quits_only_where_a_hidden_window_cannot_be_found_again` is the test that pins the opposite today: it asserts `!close_quits_app("linux")`. It is changed first, fails, and then the code changes.
- The frontend reads the answer through `desktop_close_quits_app`; a test of the story in `src/tests` pins what the window does when the answer is true on a platform that is not Windows, if one is missing.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The change is one line in `close_quits_app` (`main.rs:6613`); the frontend already branches on the answer (`App.tsx:3296`), so no screen changes.
- The macOS Dock's reopen path stays macOS-only and is untouched.

## Out Of Scope

- A tray icon, or keeping the app hidden: nothing on Linux brings a hidden window back.
- Whether the process really ends on the bench (US-1).

## Validation

The Mac's `cargo test` of the changed test and the frontend tests that touch the quit flow pass in a clean environment.

## Record

2026-12-06, by [CR335](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr335-close-the-window-quits-on-linux.md), commit `a0cad5c9` on `cv-016-nautilus-on-linux`. Two tests failed first (the Rust assertion and the rule's source), then passed: 6 `close_` Rust tests and 5 of `windowsCloseQuitsApp`, on the Mac in a clean environment. The bench shows the process ending in US-1.

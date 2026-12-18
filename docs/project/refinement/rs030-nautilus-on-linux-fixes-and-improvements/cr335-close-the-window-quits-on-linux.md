[< RS030](index.md)

# CR335: Close the Window Quits on Linux

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR335: feche-a como done"). On the branch `cv-016-nautilus-on-linux` (`a0cad5c9`), merged into `main` by `7e54b171` (2026-12-06), not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-003.TS-1.

## Friction

The story and its reasons are in [CV-016.DS-003.TS-1](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-ts-1-closing-the-window-quits-on-linux/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch `cv-016-nautilus-on-linux` (fast-forwarded to `main` first), commit `a0cad5c9`:

- Test first, in two places. The Rust test `closing_the_window_quits_only_where_a_hidden_window_cannot_be_found_again` now asserts `close_quits_app("linux")`, and a new case in `src/tests/windowsCloseQuitsApp.test.ts` asserts the rule names Linux. Both **failed before the change**, for the right reason (the Rust assertion on Linux, and `"linux"` missing from the rule's source).
- Change: `close_quits_app` is `matches!(target_os, "windows" | "linux")` in `src-tauri/src/main.rs`, with its comment updated. Nothing in the frontend changes: it already asks the native side and routes a close through the quit confirmation (`App.tsx:3296`).
- Green on the Mac, in a clean environment: the 6 `close_` Rust tests and the 5 tests of `windowsCloseQuitsApp`.
- The dialog's text "To keep agents working, minimize the window instead of closing it." is the same one Windows shows, and holds on Linux.

The process really ending on the bench is the next story ([US-1](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-1-close-the-window-and-the-app-ends/index.md)); this CR only pins the rule.

## Not Done

- The process really ending on the bench: US-1.
- Merged into `main` by `7e54b171` (2026-12-06), not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

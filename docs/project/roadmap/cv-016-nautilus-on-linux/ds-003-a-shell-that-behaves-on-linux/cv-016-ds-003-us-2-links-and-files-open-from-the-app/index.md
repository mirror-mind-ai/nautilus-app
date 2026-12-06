[< Parent](../index.md)

# CV-016.DS-003.US-2 - Links and Files Open from the App

**Status:** 🟡 Planned. Opened by [CR338](../../../../refinement/rs030-nautilus-on-linux-the-shell/cr338-links-and-files-open-from-the-app-on-linux.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want a link, a file and a folder to open from the app on Linux,
So that the Journey's work does not stop at the window's edge.

## Outcome

A link in the chat opens the browser, a file of the Journey opens, "Show in folder" shows it, and "Create it in another folder" opens a file chooser, all from a normal session.

## Acceptance Behavior

```text
Given the dev app started from a normal session
When the Navigator clicks a link in a reply, opens a file, shows it in its folder and chooses another folder
Then the browser, the file's program, the file manager and the chooser each open
```

## Tests First

- There is no automated test where the code cannot say so; the program names for Linux are already pinned (`main.rs:16599`).

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Opening a link, a file and a folder go through `xdg-open`, already coded for Linux; they work in a real session. In DS-002 the dialog "Failed to execute default Web Browser" was the bench's `env -i`, not the app.
- What may fail: the file chooser, which may need `xdg-desktop-portal` that the Mint of the bench may not have.
- The bold link's click is its own step this time, not "normal".

## Out Of Scope

- A file chooser that needs a portal not installed: written as a finding with its owner.

## Validation

The Navigator's observation, step by step, with each step confirmed or refuted on its own.

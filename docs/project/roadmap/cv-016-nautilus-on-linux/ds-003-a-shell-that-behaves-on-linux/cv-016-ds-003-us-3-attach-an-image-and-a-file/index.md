[< Parent](../index.md)

# CV-016.DS-003.US-3 - Attach an Image and a File

**Status:** 🟡 Planned. Opened by [CR339](../../../../refinement/rs030-nautilus-on-linux-the-shell/cr339-attach-an-image-and-a-file-on-linux.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to attach an image and a file to the Composer,
So that the agent can read what I mean.

## Outcome

A file dragged in, one chosen with the button and an image pasted attach to the Composer, and what pasting a file copied in the file manager does today is written down.

## Acceptance Behavior

```text
Given the dev app and a file manager
When the Navigator drags a file in, chooses one with the button and pastes an image
Then each attaches; and a file copied in the file manager and pasted is observed and recorded, whatever it does
```

## Tests First

- There is no automated test: it is the Navigator's observation. A paste of a copied file on Linux attaches nothing today (`clipboard_files.rs` reads the list on Windows only), which is predicted, not assumed.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The pasted image works (it is the page's bytes, copied by `pasted_image`).
- A paste of a copied file attaches nothing: the file manager puts `text/uri-list` or `x-special/gnome-copied-files`, which the shell does not read on Linux.
- Dragging a file in may or may not work in the Tauri window on X11; that is what is measured.

## Out Of Scope

- Building the Linux clipboard read: it is a decision after this story, not part of it.

## Validation

The Navigator's observation, step by step.

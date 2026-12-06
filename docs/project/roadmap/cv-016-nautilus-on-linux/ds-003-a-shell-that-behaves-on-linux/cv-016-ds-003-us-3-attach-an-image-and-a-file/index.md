[< Parent](../index.md)

# CV-016.DS-003.US-3 - Attach an Image and a File

**Status:** 🔵 In progress. Expectations written, the bench run is next. Opened by [CR339](../../../../refinement/rs030-nautilus-on-linux-the-shell/cr339-attach-an-image-and-a-file-on-linux.md) on 2026-12-06.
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

## Expectations Written Before the Run (2026-12-06)

**What the code says, read on 2026-12-06.**

- **Dropping** goes through the webview's drag-and-drop event (`listenForFileAttachments`, `onDragDropEvent`), which hands over the paths; the Composer shows an active state on enter.
- **The attach button** calls `choose_file_attachments`, which opens an `rfd` dialog (the portal, as for the folder chooser that worked in US-2). Its title is the literal `"Anexar arquivos"`, in Portuguese, in an app whose other text is English: this is read, not seen yet.
- **Pasting** (`handleComposerPaste`): when the paste carries files, the Composer first asks `inspect_clipboard_files` for their own paths. That answers **nothing on Linux**, because the clipboard's file list is read only on Windows (`CF_HDROP`). The Composer then falls back to treating each pasted file as an image: `save_pasted_image` keeps the bytes as `pasted/pasted-YYYYMMDD-HHMMSS.<ext>` in the Journey's folder (with a `.gitignore` that keeps it out of Git) and attaches that copy; anything that is not a PNG, JPEG, GIF, WebP or BMP is refused with "What was pasted is not an image this application can read". A paste with **no** files, only text, is left to the input.
- What WebKitGTK puts in the paste event when a file manager copied a file is **not known**: it may expose the file in `clipboardData.files`, or only the text of its path or `file://` address. That is what A6 measures.

**The bench.** The dev app from the short command of the setup guide, on the Journey of the earlier stories. A text file `ola.md` is in its folder, and an image file is needed: save any picture as `~/Pictures/teste.png` (the Xfce screenshot tool does it).

| # | Step | Expected |
|---|------|----------|
| A1 | Drag `ola.md` from the file manager onto the app window | The Composer shows its active state while over it; on drop, `ola.md` appears as an attachment of the next message |
| A2 | Press the Composer's attach button | A file chooser opens (its title in Portuguese, "Anexar arquivos", is expected and noted); choosing `ola.md` and `teste.png` attaches both |
| A3 | Take a screenshot with the Xfce tool, choose "Copy to the clipboard", then paste in the Composer (Ctrl+V) | The image attaches; on disk `pasted/pasted-<date>-<time>.png` exists in the Journey's folder, with a `pasted/.gitignore` |
| A4 | Send a message with one image and one text file attached: "What is in the image, and what does the file say?" | The agent answers about both |
| A5 | Drop a file that cannot be attached (a folder, or more files than the limit) | A message in the Composer says why, and nothing attaches |
| A6 | **The measure.** In the file manager select `ola.md`, copy it (Ctrl+C), click in the Composer and paste (Ctrl+V). Say exactly what happens | Prediction, not decision: nothing attaches by its own path (the file list is not read on Linux). The outcomes to tell apart: (a) nothing happens, (b) text appears in the Composer (say which: a path, a `file://` address, the name), (c) a refusal appears (say its words, probably the "not an image" one), (d) it attaches (say as what: the file's own path or a copy under `pasted/`) |
| A7 | The same with `teste.png` copied in the file manager | Prediction: either it attaches as a copy under `pasted/` (if the webview exposes the file) or the same as A6. Say which |

For each step the Navigator says what happened, in his own words; A6 and A7 are measurements, and any outcome is an answer. **No code is built in this story.** The decision about reading the Linux clipboard's file list (it holds `text/uri-list` or `x-special/gnome-copied-files`) comes after A6 and A7, and it is the Navigator's.

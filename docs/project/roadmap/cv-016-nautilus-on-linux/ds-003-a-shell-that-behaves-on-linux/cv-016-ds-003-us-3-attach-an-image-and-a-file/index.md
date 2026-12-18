[< Parent](../index.md)

# CV-016.DS-003.US-3 - Attach an Image and a File

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06, with A3 recorded as refuted, with its cause. Opened by [CR339](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr339-attach-an-image-and-a-file-on-linux.md) on 2026-12-06.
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

## Record: the first bench run, 2026-12-06

Reported, in these words: "A1 -> ok. A2 -> ok. A3 -> nao sei como tirar uma captura com o xfce. A4 -> ok. A5 -> ok. A6 -> (b) ele incluiu o path do arquivo no composer: /home/<user>/bench-home/Mirror Journeys/teste-do-app-no-linux/ola.md. A7 -> mesma coisa de A6".

| # | Result |
|---|--------|
| A1 | **Confirmed**, on his word: dragging a file attaches it |
| A2 | **Confirmed**, on his word: the button's chooser attaches. The title in Portuguese was not said either way |
| A3 | **Not run**: the Navigator did not know how to take a screenshot on Xfce; the way is given in the next step, with a second way that needs no screenshot tool |
| A4 | **Confirmed**, on his word: the agent answered about what was attached |
| A5 | **Confirmed**, on his word: what cannot be attached is refused |
| A6 | **Measured: outcome (b).** Pasting a file copied in the file manager puts its **full path as text** in the Composer, `/home/<user>/bench-home/Mirror Journeys/teste-do-app-no-linux/ola.md`. Nothing is attached |
| A7 | **Measured: the same as A6**, for the image file: its path as text, no attachment, no copy under `pasted/` |

**What the measure says.** On Linux the webview does not expose a copied file as a file in the paste event: it carries the file's path as text, and the Composer, which leaves a paste with text to the input, inserts it. So `inspect_clipboard_files` is not reached, and the route that Windows has (attach by the file's own path) has no counterpart. What the person gets today is the path in the message, which the agent can read; it is not an attachment (no chip, no size and type check). The outcomes (c) and (d) did not happen. **No code was built.**

**The decision is the Navigator's and is still open:** build the attachment of a pasted path (the text is already a path to a file the Journey can read), or leave arrastar and the button as the ways, with the pasted path as a convenience. The measure alone does not choose.

## Record: the decision on the paste and A3, 2026-12-06

**Decision (the Navigator):** "o colar pode ficar do jeito que está". A file copied in the file manager keeps arriving in the Composer as its path in text; no attachment by paste is built. Arrastar and the button are the ways to attach a file on Linux.

**Why the path arrives as text, read in `src/domain/pastedImage.ts`:** `filesInPaste` returns no files when the paste carries any text (`text/plain`), "a paste that carries text is a paste of text, even when a picture of the same content comes along". The file manager's copy carries the path as text, so the paste is left to the input. That is the rule of every system, applied to what the Linux file manager puts on the clipboard.

**A3, refuted, reported in these words:** "a imagem nao vira anexo no composer depois de copiada usando a ferramenta de screen capture do mint. A pasta pasted nao foi criada."

- **What the code does with such a paste.** A paste with no text and no files is left alone: `handleComposerPaste` returns at `if (!files.length) return;`, with no message. So an image the webview does not expose as a file makes nothing happen, which is what the Navigator saw, and `pasted/` is never made because `save_pasted_image` is never called.
- **What is not known, and is the next measure:** whether the webview received the image at all. The screenshot tool may not have left an image on the clipboard (it only does when "copy to the clipboard" is the chosen action), or WebKitGTK may offer the image in the paste event as an item and not as an entry of `clipboardData.files`, which is where the Composer looks. Which of the two is a finding with different owners: the tool and the way it was used, or the Linux webview and the paste handling (a candidate CR in `src/domain/pastedImage.ts` and `App.tsx`, for Linux).
- **The measure.** In the dev app's inspector, a listener on the page logs what a paste carries (the exact snippet is in the next step). Run it with the screenshot tool's image and again with an image copied from the browser ("Copy image").

### A3's measure, 2026-12-06

The Navigator put a listener on the page, in the dev app's inspector (the console answered `undefined`, which is the value of the statement that adds a listener, not an error), and pasted into the Composer twice. Reported, in these words:

- Screenshot copied with the Mint screenshot tool: `{"types":[],"files":[],"items":[],"text":""}`
- Image copied in the browser ("Copy image"): `{"types":["text/html"],"files":[],"items":["string:text/html"],"text":""}`

**What it says.** The paste event of the screenshot carried **nothing at all**: no type, no file, no item. So the Composer had nothing to attach, and doing nothing is what the code does with that. The browser's image arrived only as `text/html` (the markup around the image, which holds the picture's address and not its bytes), with no file and no `image/*` item, so the Composer had no image to keep either. In both cases the webview was **not given the image bytes**.

**What it does not say.** Whether the clipboard held an image that WebKitGTK did not offer to the page, or held no image at the moment of the paste. The second is a known property of X11: the data belongs to the program that copied it, and when that program exits (the screenshot tool does) the clipboard empties unless a clipboard manager keeps it. The empty paste of the screenshot fits that; the browser's case, which was still running, does not decide it, since it gave HTML only. The next measure separates them with an image that stays on the clipboard: `xclip` puts a file there and keeps running as its owner, and the paste event shows what the webview then sees.

### The "emptied clipboard" reading is weakened, 2026-12-06

The Navigator reported, in these words: "a hipotese de a area de transferencia ter esvaziado nao e verdadeira porque quando eu copiei o screenshot e voltei para o mac, sem querer eu apertei cmd+V enquanto estava no composer do nautilus. A imagem copiada no linux foi colada aqui."

So the screenshot copied in the guest **did reach a clipboard that held an image**: pasted on the Mac side (UTM's clipboard sharing between the guest and the host), the image was there and the Mac's Nautilus Composer took it. That is an observation of the clipboard at the host, not of the guest's webview, and two caveats stay: the sharing agent in the guest may have read the image while the screenshot tool was still its owner, and the guest's own paste might have run after the tool had exited. What the observation does show is that the image existed on a clipboard after the copy, and that the first reading of the agent ("the tool exited and the clipboard emptied") has no support. It leans to the other cause: the guest's webview did not offer the image to the page (`types: []`), but this is **not yet measured**. The `xclip` test, with a program that keeps owning the image, stays the measure that separates them. It also does not need the Mac.

### A3's cause: the webview does not offer a clipboard image to the page, 2026-12-06

The Navigator ran the separating measure. `xclip` put `teste.png` on the clipboard as `image/png` and kept running as its owner. Reported, in these words: "com o xclip temos o mesmo comportamento de nao colar nada no composer (nem no console do inspect). Abri o Libre Office writer e o colar a imagem funcionou."

**Result.** With a program that keeps owning the image, the clipboard certainly holds it: LibreOffice Writer pasted it. The app's Composer, in the same state, got nothing, and the inspector's listener showed nothing either. So **the emptied-clipboard reading is refuted** (twice: by the host-side paste and by this), and **the cause of A3 is on the app's side of the glass**: WebKitGTK, as the Tauri window runs it (2.52.6), does not hand a clipboard image to the page, neither as a file nor as an item. A paste of an image through the web view's own paste event does not exist on this bench.

**What follows for the app, read from the code, not tried.** The Composer's image paste lives entirely in the page (`handleComposerPaste`, `filesInPaste`, `save_pasted_image` fed with bytes the page sends), so on Linux it has nothing to work from. The Windows paste of files works by asking the native side for the clipboard (`inspect_clipboard_files`), and the same shape could ask the native side for an image on Linux: a command that reads the clipboard's `image/png`, hands it to `save_pasted_image_at`, and a page that calls it when a paste carries no files and no text. That needs a library to read the clipboard from Rust on X11 (and, if Wayland is ever supported, on Wayland), which is new code and a new dependency, packaged in DS-004. It is **a candidate, not decided.**

**Owner of the finding:** the Linux shell (this capability), not the Composer's logic and not the bench.

### Closing, 2026-12-06

The Navigator validated the story ("Valido a CR339: feche-a e a US-3, registrando o A3 como refutado com causa") and chose, for the pasted image on Linux, to open a captured CR: [CR345](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr345-paste-an-image-on-linux-through-the-native-clipboard.md). Summary of the steps: A1, A2, A4 and A5 confirmed; A6 and A7 measured (outcome (b)) and decided (the paste stays as it is); **A3 refuted, cause: the webview does not offer a clipboard image to the page**; the Portuguese title of the chooser ("Anexar arquivos") was read in the code and not reported seen, and stays a small note.

[< RS016](index.md)

# CR322: Show Images and Any Text File in the Field Viewer

**Status:** planned 2026-12-04; read against the code, nothing built and nothing run
**Driver:** Navigator
**Requested:** on 2026-12-04, in this Journey, as the fifth and sixth of six requests about the Agentic Field: "I would like image files to be shown in the panel." And: "Use some way to know whether the selected file is text and, if it is, show it regardless of its type. We can show plain text only."

## Why these two are one CR

Both change one decision: what the viewer is willing to read and how it learns what kind of thing a file is. Today the answer is the file extension and nothing else; the CR moves it to a look at the file, with the extension as a hint. They share the native read, the viewer's states and the bound. Unlike CR320 and CR321 this one touches Rust.

## Friction

**Read from the code, not yet observed running.**

- `src-tauri/src/main.rs:2709` (`documentation_preview_kind`): only `.md` and `.markdown` are `markdown`, only `.txt` is `text`, everything else is `unavailable`. So a `.json`, `.yaml`, `.csv`, `.log`, a source file or a file with no extension is refused, though it is text.
- `src/app/JourneyDocumentationBrowser.tsx:380`: for a file the tree marked `unavailable`, `showNode` does not ask the native side at all; it shows "Preview unavailable" at once. The refusal happens before any content is looked at.
- `src-tauri/src/main.rs` (the document read, around 2899): the read is capped at `DOCUMENT_PREVIEW_MAX_BYTES` and returns `invalid_utf8` when the bytes do not decode. So the content check the request asks for half exists already, after the extension gate.
- There is no image path: the content type has `markdown | text | unavailable` (`src/domain/journeyDocumentation.ts:10, 32-40`), and no command returns an image's bytes. `tauri.conf.json` has `"csp": null` and no asset protocol is configured, so an image cannot be loaded by a file URL; it has to come through a bounded native read like the text does.

## What was planned

1. **Text by content.** For a file whose extension is not known, the native read looks at it: within the existing size bound, no NUL byte in the first bytes and the whole decodes as UTF-8, and it is `text`, shown as plain text. The `markdown` rendering stays for `.md` and `.markdown` only. The frontend stops refusing a file by extension before asking.
2. **Images.** A known set (`png`, `jpg`/`jpeg`, `gif`, `webp`, `svg`) gets a new `image` kind. The native read returns the bytes for the viewer to draw as an `<img>`, through the same checks as a document (inside the Journey's root, no symbolic link). An SVG is drawn as an image and never inlined, so its scripts do not run. The viewer shows the image fitted to the panel.
3. **The tree.** The type icon keeps following the extension; it is decoration, not the decision.

## Decisions I recommend and the Navigator has not made

- **A larger bound for images.** The 1 MiB document bound would refuse most photographs and screenshots. I recommend a separate, larger image bound (a figure to be measured against the app's memory, not guessed; I would start from what the Composer already allows for an attached image) and the same plain "too large" message as today beyond it.
- **Formats the system's web view may not draw** (for example HEIC) are said to be unsupported, not shown as broken pictures. The macOS floor is 12.0 with WebKit 15 (`config/runtime-compatibility.json`), so the first set above is the safe one.
- **What "text" means for a file that is large.** A text file over the bound stays "too large", as now, not truncated; showing the beginning is a different CR.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app. Whether the web view draws each format at the macOS floor has not been tested.

## Falsifier

Select a `.json`, a `.yaml`, a `.log` and a file with no extension that holds text: each shows as plain text. Select a PNG, a JPEG and an SVG inside the Journey: each is drawn in the panel. Select a binary that is not an image (an archive): "Preview unavailable", with the reason. Select a text file larger than the bound: "too large". Select a symbolic link to an image outside the Journey: refused as before. If a text file is still refused for its extension, or an image shows as unavailable, this CR reopens.

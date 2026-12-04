[< RS016](index.md)

# CR322: Show Images and Any Text File in the Field Viewer

**Status:** done 2026-12-04, on the Navigator's word after validating in the dev app; on branch `cr322-images-and-text-in-the-field-viewer` (`b0b0c39b`, `436261cf`), merged into `main` on 2026-12-04 (`7afeccb3`)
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

## Decisions taken

On 2026-12-04 the Navigator accepted the recommendations: a larger bound for images, formats the web view may not draw said as unsupported, and a text file over the bound still "too large", not truncated.

## What was built

Worktree `~/.cache/nautilus-cr322`, branch `cr322-images-and-text-in-the-field-viewer`, cut from local `main` after the CR321 merge. Two commits: `b0b0c39b` (see below) and `436261cf`.

- `src-tauri/src/main.rs`: `documentation_preview_kind` now says `image` for png, jpg/jpeg, gif, webp and svg (by extension), `markdown` for `.md`/`.markdown`, `text` for `.txt`, and `unavailable` for the rest, which now means "the extension does not say". The document read looks at the file: an image is returned as a `data:<media type>;base64,...` string within **20 MiB** (`IMAGE_PREVIEW_MAX_BYTES`, the bound the Composer already puts on a pasted image; I did not measure the app's memory or the IPC cost of a string that large); a file the extension does not name is read at its first 8 KiB, and with no NUL byte it is text, shown plain, otherwise it is `unsupported_type`, named before its size is mentioned. A text file past 1 MiB is `oversized`; one that is not UTF-8 is `invalid_utf8`; a symbolic link is refused, as before. An SVG is drawn as an image and never inlined.
- `src/domain/journeyDocumentation.ts`: `image` is a preview kind, and an image's content is accepted only as a data URL of one of those formats, so no link, page or script can reach the viewer.
- `src/app/JourneyDocumentationBrowser.tsx`: no file is refused by its extension before the native side is asked; an image is drawn in an `img` named for the file; the "Kind" shown is the one the content turned out to be; the messages for a binary and for a too large file name the limits.
- `src/styles/app.css`: the image fits the panel and keeps its proportions.

Formats such as HEIC are not in the list, so they are read as binary and shown as unsupported.

### A defect in CR321 found on the way

`npm run build` failed on `main` after CR321 was merged: a test of mine read the stylesheet through an untyped import and the build's type check refuses an implicit `any` in a test file. The suite and my bare `tsc --noEmit` passed, because they do not apply the build's rules to test files, so neither CR321's closing nor its merge caught it. I found it only when I needed `dist` to compile the Rust tests. It is fixed in `b0b0c39b` on this branch, so `main` stays unable to build until this CR is merged. Nothing was pushed or released in between. From now on I run `npm run build` before committing and before closing a CR.

## Tested

Test first, done properly this time. Rust: the new tests were run against the old code, with the same constant and imports so they compiled, and five failed (the images, the text by content, the large text, the image bound and the listing); the symbolic-link and binary cases passed because the old code already refused them. Then against the new code: `cargo test --bin mirror-desktop` 676 passed, 0 failed, 15 ignored. Front end: `src/tests/cr322ImagesAndText.test.tsx` failed in six places before the code. Suite in a clean environment and a throwaway `HOME`, with `/usr/sbin` on the `PATH`: 433 files, 3,662 tests passed, 10 skipped; `npm run build` passes. One existing test's text, "Unsupported document type", is kept as the start of the new message.

One false start worth saying: my first Rust run failed to compile for a reason that was not the tests' (`dist` did not exist), so that was not a valid red; the one above is the valid one.

## Observed

Nothing. Not seen in the running app. Whether the web view draws each format at the macOS floor, how a 20 MiB image moves through the bridge and whether the viewer stays responsive were not tried.

## How to validate in the dev app

In a Journey folder of the test home, put a few files: a PNG, a JPEG, an SVG, a `.json`, a `.yaml`, a `.log`, a file with no extension holding text, a `.zip` or other binary, and a text file larger than 1 MiB. Select each in the Agentic Field: the images are drawn fitted to the panel, the text files show as plain text, the binary says "Unsupported document type", the large text says it is too large. With a large photograph (several MiB), see that it opens and the app stays responsive. Check an `.md` still renders as Markdown.

## Closed

On 2026-12-04 the Navigator wrote "CR validada. Pode fechar" (the CR is validated, close it). The report does not list which steps of the validation script were run, so this record claims none of them beyond that word; in particular the large-photograph step, which was the one meant to measure the cost I had not measured, has no result recorded here.

Delivery: merged into `main` by a merge commit (`7afeccb3`) at the closing. `src/` and `src-tauri/` on `main` are identical to the tested branch (no diff), and `npm run build` passes on `main` after the merge, which also carries the fix to CR321's test (`b0b0c39b`). Not pushed, and not in a release.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app. Whether the web view draws each format at the macOS floor has not been tested.

## Falsifier

Select a `.json`, a `.yaml`, a `.log` and a file with no extension that holds text: each shows as plain text. Select a PNG, a JPEG and an SVG inside the Journey: each is drawn in the panel. Select a binary that is not an image (an archive): "Preview unavailable", with the reason. Select a text file larger than the bound: "too large". Select a symbolic link to an image outside the Journey: refused as before. If a text file is still refused for its extension, or an image shows as unavailable, this CR reopens.

[< RS040](index.md)

# CR396: Write and Render the Canvas in HTML

**Status:** done 2026-12-20; merge `a7bc8fc6`
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `cr396-canvas-in-html`, worktree `~/.cache/nautilus-cr396`
**Manual:** no page changes; `docs/manual/` has only the install and update guide, and no page covers the Canvas yet
**Requested:** on 2026-12-19, when the Navigator opened RS040: support for the canvas to be written and rendered in HTML.

## Friction

The canvas is a Markdown file drawn by `ArtifactMarkdown` (`JourneyCanvasSurface.tsx`), so what the agent can draw is limited to what Markdown shows: no layout, no colour, no chart.

## What Is Known

Read in the code on 2026-12-19, not run.

- The surface hosts the drawing and "supplies no shape and names no genre" (CR112); today its content is read from the Journey's canvas file and rendered as Markdown.
- Rendering HTML written by an agent is a trust question: the file can carry scripts and remote addresses. `docs/privacy.md` states what leaves the machine.

## Not Known

Which file the HTML lives in, and whether the Markdown canvas keeps working beside it; how it is rendered safely (a sandboxed frame with scripts off, no network, no access to the app's state); whether links and images in it may leave the frame; how it looks in the app's themes, and whether the agent is told the theme; how it prints or is shared.

## To Plan When It Is Pulled

Decide the file and the safety rules first and write them down, then render it in an isolated frame, test first, with the Markdown canvas unchanged. Nothing in it can reach the app or the network.

## Decided by the Navigator (2026-12-20)

- **Both formats.** The Markdown canvas keeps working; the HTML canvas is shown only when its file exists.
- **An isolated frame with no scripts and no network.**
- **Links and images are allowed**, trusting the person's own agent.
- **The canvas follows the app's theme, and the agent knows the theme.**
- **No printing or sharing in the app.** A "View in Browser" button opens the canvas in the person's browser, where printing and sharing already exist.

## Design approved (2026-12-20)

The Navigator approved the design below as recommended, with three answers: images in the app come from `https:` and `data:` only, relative images are left to the browser; CR396 carries the frame, the variables and the theme in the current prompts, and CR397 the idempotent teaching of HTML; when both files exist the HTML is drawn, with no switch.

- `canvas.html` beside `canvas.md` at the Journey root, read by the same bounded reader (no symlink, inside the root, 1 MiB, UTF-8). When it exists it is drawn; otherwise `canvas.md` is, unchanged. This changes Rust.
- The frame is an `iframe` with `srcdoc` and `sandbox="allow-same-origin"` without `allow-scripts`, so nothing in it runs. A content security policy written into the document allows only inline styles and images (`https:` and `data:`); no fetch, form, font, frame or remote style. `meta http-equiv` and `base` are removed before drawing. The app, not the frame, measures the document's height, so the view keeps one scrolling surface, and catches link clicks to open them in the browser.
- The two decisions on network meet here: images are the only thing that may come from the network, which `docs/privacy.md` must then say.
- The app injects its theme as CSS variables and `data-theme-family="dark|light"` on the document, and redraws the frame when the theme changes; the agent writes with those variables and a fallback. The prompts that teach and redraw name the variables and the current theme.
- "View in Browser" sits in the canvas header beside reload, only for the HTML canvas, and opens the file itself; there the variables fall back and relative images resolve.

## Built (2026-12-20)

- **Rust.** `read_journey_canvas_at` takes `canvas.html` first, under the same bounds as `canvas.md` (no symlink, inside the root, 1 MiB, UTF-8). An HTML canvas that exists but cannot be read is reported unavailable under its own name; the Markdown canvas is not drawn in its place. No new command: the format is told by the file name in `relativePath`.
- **The frame** (`src/app/JourneyCanvasHtmlFrame.tsx`): an `iframe` with `srcdoc` and `sandbox="allow-same-origin"`, never scripts. The app reads the document every 250 ms for its height (one scrolling surface) and its fragment.
- **The document** (`src/domain/journeyCanvasHtml.ts`): the app's head comes first with the policy `default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'`, `referrer` `no-referrer`, the six theme variables (`--mirror-background`, `--mirror-surface`, `--mirror-text`, `--mirror-muted`, `--mirror-accent`, `--mirror-border`), `color-scheme` and a transparent page. `meta http-equiv` and `base` written by the agent are removed.
- **Links.** Found while building: a sandboxed document without scripts may not call a listener the app hangs on it (WebKit gates listeners by the document's context), and a plain link would navigate the frame away. So every outgoing link is rewritten to a numbered anchor (`#canvas-link-N`, its address kept as the title). A click is answered by the listener when it runs, otherwise by the fragment it leaves; only `http` and `https` reach the browser (`open_external_url`), anything else stays inert. In-page anchors (`#section`) are kept. **Found in validation:** the first version wrote `href="#canvas-link-N"`, which inside a `srcdoc` frame resolves against the app's address; WebKit navigated the frame to `localhost:1420/#canvas-link-N` and the click did nothing. Links now point at `about:srcdoc#…`, the document's own address, so only the fragment moves (checked in Chromium without the click listener; not in WebKit).
- **Theme.** The variables come from each theme's own colours in `applicationTheme.ts`; the frame is redrawn when the theme changes. The teaching and redraw prompts, in English and Portuguese, name the theme, its family, `canvas.html` and the variables; a redraw under an HTML canvas rewrites `canvas.html` and drops the two Markdown-only rules.
- **View in Browser** in the canvas header, beside reload, only for the HTML canvas; it opens `canvas.html` through `open_journey_document`, with the system's handler for `.html`.
- `docs/privacy.md` says that the drawing's images are fetched from the addresses the agent wrote, without a referrer.

Suites: vitest 489 files, 4224 tests; Rust 719 tests; `tsc` and build passed. Not seen running by the agent: whether WebKit runs the click listener or the fragment path answers, the height in a long canvas, the light themes.

## Closed (2026-12-20)

Closed on the Navigator's word after he validated the link opening in the browser, the last of the checks he ran; merged into `main` with `git merge --no-ff` as `a7bc8fc6`. The suite passed on the merged result (489 files, 4224 tests) and the build passed; the Rust suite passed before the merge (719 tests). One defect surfaced in validation and was fixed before closing: the links (see Built).

Not reported as seen by the Navigator in this closing: the Parchment and other light themes, the redraw prompt naming the theme, a theme change redrawing the frame, View in Browser, and the click listener (the link opens by the fragment path in WebKit, which is the path that was built to work without it). Open for CR397: the theme and the variables reach the agent in the teaching and redraw messages, but nothing asks it to write the convention into `canvas-instructions.md`, so a redraw asked in plain chat does not carry it.


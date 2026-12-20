[< RS040](index.md)

# CR396: Write and Render the Canvas in HTML

**Status:** captured 2026-12-19; design decisions taken with the Navigator on 2026-12-20, nothing built
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

## Design proposed (2026-12-20, awaiting the Navigator)

- `canvas.html` beside `canvas.md` at the Journey root, read by the same bounded reader (no symlink, inside the root, 1 MiB, UTF-8). When it exists it is drawn; otherwise `canvas.md` is, unchanged. This changes Rust.
- The frame is an `iframe` with `srcdoc` and `sandbox="allow-same-origin"` without `allow-scripts`, so nothing in it runs. A content security policy written into the document allows only inline styles and images (`https:` and `data:`); no fetch, form, font, frame or remote style. `meta http-equiv` and `base` are removed before drawing. The app, not the frame, measures the document's height, so the view keeps one scrolling surface, and catches link clicks to open them in the browser.
- The two decisions on network meet here: images are the only thing that may come from the network, which `docs/privacy.md` must then say.
- The app injects its theme as CSS variables and `data-theme-family="dark|light"` on the document, and redraws the frame when the theme changes; the agent writes with those variables and a fallback. The prompts that teach and redraw name the variables and the current theme.
- "View in Browser" sits in the canvas header beside reload, only for the HTML canvas, and opens the file itself; there the variables fall back and relative images resolve.


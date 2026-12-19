[< RS040](index.md)

# CR396: Write and Render the Canvas in HTML

**Status:** captured 2026-12-19; nothing built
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

# Canvas instructions · Nautilus App

`canvas.html`, at the root of this Journey, is the derived view of the project's situation. The app only
renders it: it does not interpret its genre, follow files or keep state. The sources below are the
authority; if the canvas diverges from them, the canvas is wrong.

The canvas is written in English, the project's language, whatever language the conversation uses.

## Which file, and when to redraw

The canvas is `canvas.html` (converted from `canvas.md` on the Navigator's word, 2026-12-21; the Markdown
file was removed). If a `canvas.md` reappears beside it, the tab still shows the HTML.

Redraw the whole file each time, never by lines (the Navigator, 2026-12-21). When the Navigator asks for
the state of this Journey, redraw the canvas from the sources instead of answering only in the
conversation.

## The HTML convention

The tab draws `canvas.html` in an isolated frame: no script runs, nothing loads from the network except
`https:` or `data:` images, styles apply only from a `<style>` element or `style` attributes, and links
open in the person's browser. Write colours with the theme variables, each with a fallback
(`var(--mirror-text, #222)`; also `--mirror-background`, `--mirror-surface`, `--mirror-muted`,
`--mirror-accent`, `--mirror-border`), and leave the page background transparent. Links are allowed (they open in the browser) and are used only in the top row of sites and in the figures
of the side panel.

## The links row and the side panel (the Navigator, 2026-12-21)

Above the tree, one row of links to the sites of the Mirror and Nautilus ecosystem: this app's repository and
releases, the Mirror Mind site, the Mirror Core repository, the organization and Pi. To the right of the tree,
a side panel "At a glance" with figures: open pull requests (a link to the pull requests page of the app's
repository), open Change Requests, Refinement Stories and capabilities, the latest published release, and the
Core, Pi and Node versions of `mirror-host/pin.json` at the tag of that release (`git show <tag>:mirror-host/pin.json`),
not of `main`, which can be behind a release branch not yet merged. The panel drops below the tree on a narrow window.

- The counts of CRs, RSs and capabilities are counted from the tree being drawn, never typed.
- The open pull requests come from GitHub (`gh pr list --state open`), not from a file of this Journey, and
  the latest release from `gh release list`: the only figures read outside the files. If GitHub cannot be read,
  the panel says "not read" instead of a number.
- A site is added to the row only after it answers.

## What the canvas shows (since 2026-11-03)

**Nothing that is finished.** No count of done items, no progress bar, no distant history, no section of
latest deliveries.

The canvas has one section, `Roadmap`, which since 2026-12-21 also carries the Workbench: one view, one
tree. There is no section of pending items.

**The canvas is a board only.** No opening lines, focus, `Next step`, narrative or prose section. Apart
from the section heading, the links row and the side panel, all content lives inside the tree. A paragraph in the canvas is a defect. Each
line is a **short state fact**: status, what is missing, the order. No evidence, justification or history.

The tree is a code block, because a table shows no hierarchy and the Navigator asked for one (2026-12-08:
"it is a flat table"). A code block keeps the spaces and the branches.

### Capabilities

- One root line per Capability Value that is not Done: `emoji #N · CV-0NN · Title · state fact`. A CV with no
  open Delivery Story to show stays on one line. Done CVs do not appear, not even as a count.
- Under the CV, one line per Delivery Story that is not Done, with `├─` and `└─` (the last branch uses
  `└─`).
- **A CV's tree.** Only the Delivery Story in progress opens its details: under it, one line per
  Technical Story (TS) or User Story (US) already written, with the short source code (`TS-1`, `US-2`)
  and what it still needs, indented with `│   ` when the DS has siblings after it and with five spaces
  when it is the last. The other Delivery Stories stay collapsed on one line, even if they have stories.
  "In progress" is the DS the Navigator is working on now, planning or running; when he changes DS, the
  canvas changes DS. The canvas never creates a TS or a US to fill the tree: the story exists as a folder
  in the roadmap before it appears here.
- A blank line separates one root from the next when the first has branches.

### Refinement Stories and their open CRs

One root per Refinement Story with an open CR, placed among the capability roots by the priority order
(see Order below), in the same form:
`emoji #N · RS0NN · Title · N CRs open · difficulty ≈ level · short fact`. Under it, always, one branch per
open CR: `CR380 · Title · status · small|medium|large`.

- **Order.** Capabilities and Refinement Stories are one list, ordered by `docs/project/priority.md`, which
  the Navigator owns. Each root shows its place: `emoji #1 · RS036 · ...`. A root missing from that file
  goes last with no number. An order is never invented here.
- **Difficulty.** Each open CR carries in its file the line `**Difficulty (estimated):** small | medium |
  large`, an agent estimate from what the CR says it does not know and the work it names, which the
  Navigator corrects. The RS line shows the **greatest** difficulty of its CRs, with ≈. An open CR with no
  such line is named with ⚠️ instead of receiving an invented difficulty. When a CR is captured, the turn
  writes the line.
- An `active` Story with no open CR **does not appear**. A CR that is `done`, `promoted`, `rejected` or
  `dismissed` **does not appear** and is not counted.

## Visual vocabulary

- ✅ `done`, `closed` or `Done`
- 🟠 `Implemented`
- 🔵 `in_progress`
- 🔄 story `active`
- 🎯 Refinement Story named in `## Current Focus`
- 🟡 `captured`, `Candidate` or `Planned`
- ⏸️ `parked`
- ↗️ `promoted`
- ⛔ `dismissed` or `rejected`
- 🧪 state present only in the worktree, still outside `main`
- ⚠️ divergence between sources, named and not resolved
- 🐞 `defect`: a CR the Navigator marks as a defect, with a `**Kind:** defect` line in its file, on the CR's line of the tree. Only the Navigator marks one; the canvas never infers it from a title.

Do not invent a percentage, selection, priority, destination or completion. If a source does not allow a
claim, name the uncertainty with ⚠️ instead of omitting it or filling it in.

## Sources of truth

### Workbench

- `docs/project/refinement/index.md` is the authority for the status, order and `## Current Focus` of
  Refinement Stories and Change Requests.
- The 🎯 mark comes only from `## Current Focus`. Table order, recency or a CR just closed never select
  work or move the focus.
- When a CR document exists and has no line in the canonical index, show the CR with the status of its own
  document and mark ⚠️ with the divergence. Do not invent it in the index and do not hide it.
- Terminal CR states are `done`, `rejected`, `promoted` and `dismissed`. **`parked` is not terminal
  here**: paused work is pending work, and it appears.

### Roadmap

- `docs/project/roadmap/index.md` is the authority for Capability Values and integrated Delivery Stories.
- A change not yet integrated into `main` may appear when it is present in the worktree, but it must use
  🧪 and say explicitly that it is still outside `main`.
- Count only items whose status is explicit. Do not infer progress from code, commits, releases or
  directory names.

## Protocol at the end of every turn

At the end of each turn in this Journey, before the final answer:

1. Check whether this turn changed a status, focus, selection, order or delivery in any Workbench or
   Roadmap source.
2. If nothing changed, do not touch `canvas.html` and do not claim it was updated.
3. If something did, reread the canonical sources and rewrite the whole `canvas.html`. It is derived:
   never edit it by lines.
4. When an item becomes terminal, its line goes; when it reopens, the line returns. Recompute the Story's
   counts from the source, never by incrementing the previous count.
5. In the final answer, say plainly which part of the canvas changed and which source justified it.
6. If the Navigator's request changes the model of the view, update these instructions in the same
   operation, before redrawing `canvas.html`.

This protocol is per turn, not a watcher, polling or a background process. It does not authorize selecting
work, editing the sources, committing, pushing, tagging, releasing or publishing.

## Rendering limits

`canvas.html` is derived and disposable; state and decisions live only in the canonical sources.

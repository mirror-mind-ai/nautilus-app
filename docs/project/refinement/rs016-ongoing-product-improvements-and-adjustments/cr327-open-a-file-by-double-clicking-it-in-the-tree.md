[< RS016](index.md)

# CR327: Open a File by Double-Clicking It in the Tree

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `89557f97` (code `12058139`), together with its associated CR; no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-04, in this Journey: "Create a CR so that when I double-click a file in the tree, the app opens the file (equivalent to clicking the Open file button)."

## Friction

**Read from the code, not yet observed running.**

- The tree's items are buttons with a single handler for the pointer, `onClick={() => onSelect(node)}` (`src/app/JourneyDocumentationBrowser.tsx`, in `renderTreeNode`). There is no `onDoubleClick` anywhere in that file, so a double-click on a file does only what two single clicks do: it shows the file in the viewer.
- To open the file in the system's program the person has to look for the "Open file" button in the viewer's bar, or right-click the item and choose Open (CR321). Both are the same native call: `openSelectedNode`, which calls `openJourneyDocument(journeyId, relativePath)` and says a failure in the field's own banner.
- A file manager's double-click on a file opens it, which is what the request asks for.

## What was planned

1. **A double-click on a file in the tree opens it,** through `openSelectedNode`, the function the "Open file" button and the menu's Open already use, so that the three ways give one behaviour and one error message.
2. **The first click of the double-click still selects the file,** as it does now. A double-click is two clicks and then the double-click event, so the file is selected, shown in the viewer, and opened outside the app. That is what a file manager does too (the file is selected, then opened).
3. **Folders are not changed.** The request names files. A double-click on a folder keeps doing what a single click does, which is to show its listing in the viewer; the arrow opens and closes it. Whether a double-click should also expand a folder, as in a file manager, is not asked for and is left out.
4. **The tree's root and the briefing button are not files** and are not changed.

## One thing to watch while building

Each of the two clicks calls the selection, and selecting reads the file again for the viewer. The second read is wasted work and, on a slow disk or a large file, could make the viewer flash its "Reading artifact" state while the program opens. If the build shows that it does, the fix is in this CR: a selection of the place that is already shown reads nothing. I have not measured whether it does.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app.
- Not decided and not asked for: Enter on a focused item to open it (the keyboard's counterpart), double-click on a folder, and a double-click on an item in the folder's listing in the viewer, which is another surface.

## Falsifier

Double-click a Markdown file in the tree: it opens in the system's program, the same as pressing Open file, and the viewer shows it as before. Double-click a file that has no program to open it: the field's banner says so, once, as it does for the button. Double-click a folder: it behaves as one click. Double-click a file in a Journey whose conversation is working: nothing about the turn changes. If a double-click only selects, or opens the file twice, or flashes the viewer, this CR reopens.

## Built

`openOnDoubleClick` (`src/app/JourneyDocumentationBrowser.tsx`) opens a file through the same `openSelectedNode` as the Open file button and the tree menu; a folder is not opened. Tests, written first and seen failing, in `src/tests/cr327DoubleClickOpen.test.tsx`. Not seen running.

## Validation

The Navigator tested it in the dev app and reported, on 2026-12-07: "tested and it worked", and asked to close it. The steps he took one by one were not reported, so none is claimed. The suite on the merged result: 451 files, 3846 tests passed, 10 skipped.

[< RS016](index.md)

# CR323: Copy the Full Path From the Field Tree Menu

**Status:** planned 2026-12-04; read against the code, nothing built and nothing run
**Driver:** Navigator
**Requested:** on 2026-12-04, in this Journey: "Let's implement a new improvement so that the context menu of the field's folders and files has the option to copy the full path. This is very useful for the user who wants to point the agent at a specific file."

## Friction

**Read from the code, not yet observed running.**

- The right-click menu of the Agentic Field's tree has Open, Take to the Composer (files only) and Reveal (`src/domain/fieldFileActions.ts`, `src/app/ArtifactContextMenu.tsx`). There is no way to get an item's path out of the field: Take to the Composer attaches a file, but a person who wants to *tell* the agent where something is, in a sentence, or to point it at a folder (which the Composer cannot attach), has to type or reconstruct the path.
- The whole path is already known to the field. `documentationLocation(workspaceRoot, relativePath, homeDirectory)` returns `full`, the Journey's registered folder joined to the item with the separator of that folder, and it already resolves a leading `~` with the home folder. The path bar uses it today for the same item (`src/domain/journeyDocumentation.ts`).
- The app already writes to the clipboard: `writeText` from `@tauri-apps/plugin-clipboard-manager`, with `clipboard-manager:allow-write-text` in `src-tauri/capabilities/default.json`, used by the message copy action (`src/app/MessageCopyAction.tsx`). Nothing native needs to be added.

## What was planned

1. **A menu entry, Copy full path**, for a file and for a folder, and for the tree's root (the Journey's own folder). It writes `full` to the clipboard through the existing writer.
2. **Position:** after Take to the Composer and before Reveal, so that the actions that bring the item to the agent sit together. For a folder: Open, Copy full path, Reveal Folder....
3. **When the Journey's folder is not known** (`full` is undefined), the entry is shown disabled with the reason as its title, the way Take to the Composer shows its refusal, and nothing is copied.
4. **A failed write says so**, in the banner the field already uses for an action that failed. A successful one is silent, as in a file manager: the menu closes and the clipboard holds the path. Whether it should also confirm is the Navigator's call.
5. What is copied is the path alone, with no quotes and no trailing separator, so it can be pasted into a message or a terminal. A path with spaces is copied as it is, unquoted.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app.
- Not decided and not asked for: a relative path option (relative to the Journey), or a "copy as a path the agent will read" with quotes. Recorded as possible later requests, not part of this CR.

## Falsifier

Right-click a file: Copy full path is offered; paste in a text field and the whole path of that file appears. Do the same for a folder, for a file at the Journey's top level and for the tree's root: each pastes its own absolute path. In a Journey whose folder lives under the home folder, the path pasted has the home folder written out, not `~`. If the entry is missing, pastes a relative path, or pastes the wrong item, this CR reopens.

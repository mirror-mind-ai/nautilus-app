[< RS016](index.md)

# CR321: Open and Attach From the Field Tree, and Open a File's Folder

**Status:** planned 2026-12-04; read against the code, nothing built and nothing run
**Driver:** Navigator
**Requested:** on 2026-12-04, in this Journey, as the third and fourth of six requests about the Agentic Field: "When I right-click the tree items I would like to have options to open the files and also to take them to the composer in the Conversation tab." And: "When I am viewing a file, I would like an additional button to open the file's folder."

## Why these two are one CR

Both add an action to the Agentic Field's existing chrome (the item's context menu and the viewer's action bar), both call the same native opens that already exist, and both are small and frontend-only. They are validated in one pass: right-click an item, open a file, look at its folder.

## Friction

**Read from the code, not yet observed running.**

- `src/app/ArtifactContextMenu.tsx`: the right-click menu has exactly one entry, "Reveal File..." or "Reveal Folder...". There is no way to open an item, and none to take it to the Composer, from the tree.
- `src/app/JourneyDocumentationBrowser.tsx:679-683`: the viewer's action bar shows "Open folder" when a folder is shown and "Open file" when a file is shown. A file has no way to open the folder it lives in; "Reveal File..." in the menu is the nearest thing, and it is a different gesture (it selects the file in the file manager).
- The native calls already exist: `openJourneyDocument`, `openJourneyFolder` and `revealJourneyArtifact` (`src/app/journeyDocumentationStorage.ts`, `chatLocalReferenceNavigation.ts`). Whether `open_journey_folder` accepts the empty path for a file at the workspace root is not established (`src-tauri/src/main.rs:3591`); it has to be tried, and if it refuses, the button opens the workspace folder by the call that does.
- The Composer already takes files: `attachDroppedFiles(paths)` (`src/app/App.tsx:4030`) inspects absolute paths and adds them as pending attachments, the way a dropped file does. It returns quietly when the Journey's thread is not ready, a turn is running or the Journey is reloading. A test in `src-tauri/src/main.rs` (around line 16497) asserts that attaching a directory is an error, so a folder cannot be taken to the Composer by this route.

## What was planned

1. **Menu entries.** For a file: Open (the system's default program, as the viewer's "Open file" does), Take to the Composer, Reveal File... (kept). For a folder: Open (as "Open folder"), Reveal Folder... (kept); no Composer entry.
2. **Take to the Composer.** Builds the absolute path from the Journey's folder and the item's relative path, attaches the file as `attachDroppedFiles` does, and presents the Conversation so the person sees the attachment where they will write. The Field's component reports the request upward, as it already reports a document request downward; it does not reach into the Composer.
3. **A button in the viewer for a shown file: Open folder.** It opens the folder that contains the file. Its label has to be settled against the existing "Open folder" of a shown folder, which opens the folder itself.

## Decisions I recommend and the Navigator has not made

- **"Take to the Composer" means attach the file**, not type its path into the message. It is the route the app already has for a file, it works for an image, and it does not depend on the model reading a path. If the Navigator meant the path as text, this changes the plan and I should be told before the build.
- **Refused moments are said, not silent.** When the Composer cannot take the file (a turn running, the thread not ready), the entry is shown disabled with the reason as its title, the way the menu entries elsewhere do.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app. The attach limits above are read from code and from a test's name and assertion; none was exercised.

## Falsifier

Right-click a file in the tree: Open opens it in the system's program; Take to the Composer shows the Conversation with the file attached and nothing sent. Right-click a folder: Open opens it, and there is no Composer entry. Show a file, press the folder button: its containing folder opens, also for a file at the Journey's root. With a turn running, Take to the Composer is disabled and says why. If a file cannot reach the Composer from the tree, or the folder button opens the wrong folder, this CR reopens.

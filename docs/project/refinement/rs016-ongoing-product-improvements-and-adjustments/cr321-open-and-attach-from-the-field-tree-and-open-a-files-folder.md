[< RS016](index.md)

# CR321: Open and Attach From the Field Tree, and Open a File's Folder

**Status:** done 2026-12-04, on the Navigator's word after validating in the dev app; on branch `cr321-open-and-attach-from-the-field-tree` (`b590889d`, `d92fceed`), merged into `main` on 2026-12-04 (`30c68928`)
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

## Decisions taken

On 2026-12-04 the Navigator accepted the recommendations: "take to the Composer" attaches the file (not its path as text), a folder is not offered it, and a refusal is said by a disabled entry with its reason as the title.

## What was built

Worktree `~/.cache/nautilus-cr321`, branch `cr321-open-and-attach-from-the-field-tree`, cut from local `main` after the CR320 merge (`2fcc1b22`), one commit (`b590889d`).

- `src/domain/fieldFileActions.ts`: which entries an item's menu has, in what order, and which one is refused and why (`artifactMenuEntries`); the Composer's refusals (`composerRefusalFor`); the folder a file lives in (`parentFolderPath`).
- `src/app/ArtifactContextMenu.tsx`: draws what that says. For a file: Open, Take to the Composer, Reveal File...; for a folder: Open, Reveal Folder.... The first focus goes to the first enabled entry.
- `src/app/JourneyDocumentationBrowser.tsx`: a new button, **Open containing folder**, beside Open file for a shown file, calling the existing `openJourneyFolder` with the parent path. The empty parent path of a file at the Journey's root is the one the native side answers with the workspace folder (`resolve_journey_folder_at`, read in the code, not run).
- `src/app/App.tsx`: `takeFieldFileToComposer` builds the whole path with `documentationLocation`, shows the Conversation and attaches the file through `attachDroppedFiles`, the route a dropped file takes. No Rust changed.

**The button's label is not settled.** I wrote "Open containing folder" so that it is told apart from "Open folder", which a shown folder has and which opens that folder itself. The Navigator may change it when they see it.

## Tested

Suite in a clean environment and a throwaway `HOME`, with `/usr/sbin` on the `PATH`: 432 files, 3,651 tests passed, 10 skipped; `tsc --noEmit` clean.

Test first, with a caveat in how it was done: the tests were written before the code but I ran them for the first time after it. I then put the changed `src/app` files aside and ran them again: seven failed, the menu and viewer cases and the App wiring guard (the pure domain cases still passed because the domain file stayed). One existing guard, `src/tests/journeyDocumentationBrowser.test.tsx`, forbids the word "attach" in the browser's source, to keep the field from owning an attachment path; a comment of mine broke it and I reworded the comment, leaving the guard as it is. The existing test of the menu, which asserted one entry, was changed on purpose to three for a file and two for a folder.

## Observed

Nothing. Not seen in the running app. That an attached file reaches the Composer, that a folder at the Journey's root opens, and that a disabled entry shows its reason have not been tried.

## How to validate in the dev app

Right-click a file in the tree: Open opens it in the system's program; Take to the Composer shows the Conversation with the file attached and nothing sent; Reveal File... as before. Right-click a folder: Open opens it; there is no Composer entry. Show a file and press Open containing folder: its folder opens, also for a file at the Journey's top. Start a turn, go to the Agentic Field and right-click a file: Take to the Composer is disabled and a hover says why. Attach a large or an image file this way and see that the Composer treats it as it does a dropped one.

## Added after the first look in the dev app (2026-12-04)

The Navigator reported "everything working" and one annoyance: "when I right-click, the text of the tree node is selected". It belongs to this CR because the menu made the right-click a normal gesture on the tree. Read from the code: the items are buttons (`journey-documentation-select`, and the root `journey-documentation-root`) whose label is plain text, with no `user-select` rule, so WebKit selects the word under the pointer before the menu opens. Not reproduced by me; the Navigator saw it.

Fix, CSS only: both selectors get `user-select: none` and the prefixed `-webkit-user-select: none`, since the macOS floor's WebKit is 15. The text of a shown document is left selectable. Test first: the two cases failed before the rule and pass after. Commit `d92fceed` on the branch; suite 432 files, 3,654 tests passed, 10 skipped. Not yet seen in the app after the fix.

## Closed

On 2026-12-04 the Navigator, having used the dev app (their words: "everything working", with the text selection on a right-click the one annoyance, fixed after it), wrote "pode fechar" (close it). The report does not list which validation steps were run after the selection fix, so this record claims none of them beyond that word; the label "Open containing folder" was left as it is, the Navigator not having asked to change it.

Delivery: merged into `main` by a merge commit (`30c68928`) at the closing, as `AGENTS.md` now says. `src/` on `main` is identical to the tested branch (no diff). Not pushed, and not in a release.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app. The attach limits above are read from code and from a test's name and assertion; none was exercised.

## Falsifier

Right-click a file in the tree: Open opens it in the system's program; Take to the Composer shows the Conversation with the file attached and nothing sent. Right-click a folder: Open opens it, and there is no Composer entry. Show a file, press the folder button: its containing folder opens, also for a file at the Journey's root. With a turn running, Take to the Composer is disabled and says why. If a file cannot reach the Composer from the tree, or the folder button opens the wrong folder, this CR reopens.

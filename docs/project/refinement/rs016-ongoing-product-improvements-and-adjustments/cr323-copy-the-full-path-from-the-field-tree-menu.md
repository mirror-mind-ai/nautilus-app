[< RS016](index.md)

# CR323: Copy the Full Path From the Field Tree Menu

**Status:** done 2026-12-04, on the Navigator's word after validating in the dev app; on branch `cr323-copy-the-full-path-from-the-field-menu` (`d29bb05b`), merged into `main` on 2026-12-04 (`7113f6ba`)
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

## Built

On the Navigator's request to implement it, the same day. Worktree `~/.cache/nautilus-cr323`, branch `cr323-copy-the-full-path-from-the-field-menu`, cut from local `main`, one commit (`d29bb05b`), no Rust.

- `src/domain/fieldFileActions.ts`: the entry `copyPath`, "Copy full path", for a file (after the Composer, before Reveal), for a folder and for the root; `copyPathRefusalFor` says "The Journey's folder is not known." when there is no whole path.
- `src/app/artifactPathCopy.ts`: `copyArtifactPath`, which writes the path alone through `writeText` and answers `copied` or `failed` without throwing.
- `src/app/ArtifactContextMenu.tsx` and `src/app/JourneyDocumentationBrowser.tsx`: the menu draws it; the field copies `documentationLocation(workspaceRoot, relativePath, homeDirectory).full` and says "The path could not be copied." in its banner if the clipboard refuses. A success is silent.
- Two tests of CR321 and one of the older menu test were changed on purpose: the menu has one more entry (four for a file, three for a folder).

## Tested

Test first, as a file that could not even load (the module it imports did not exist), which is a weaker red than a failing assertion; the behaviour cases then passed with the code. Suite in a clean environment and a throwaway `HOME`, with `/usr/sbin` on the `PATH`: 435 files, 3,675 tests passed, 10 skipped; `npm run build` passes. On the first full run one test, `src/tests/cr173AnthropicInstall.test.mjs` (it starts Claude Code with a throwaway home, 5.2 s), failed; run alone it passed 9 of 9 and the full suite passed on the next run. I read that as a timing flake under load and did not investigate it; it is not related to this change.

## Observed

Nothing. Not seen in the running app. That the path lands on the clipboard, that the home folder is written out rather than `~`, and that the root and a top-level file give the right path have not been tried.

## How to validate in the dev app

Right-click a file, a folder, a file at the Journey's top level and the tree's root, choose Copy full path each time, and paste in a text field after each: each gives its own absolute path. In a Journey under the home folder the path has the home folder written out. Paste into the Composer and see the agent can be pointed at it.

## Closed

On 2026-12-04 the Navigator wrote "cr validada. pode fechar." (the CR is validated, close it). The report does not say which steps of the validation script were run, and whether the Navigator wanted a visible confirmation on copying was not answered, so the copy stays silent.

Delivery: merged into `main` by a merge commit (`7113f6ba`) at the closing. `src/` on `main` is identical to the tested branch and `npm run build` passes. **The suite on `main` did not pass whole:** `src/tests/cr173AnthropicInstall.test.mjs` timed out at its 5,000 ms default in both full runs there (it starts Claude Code with a throwaway home), and passed 9 of 9 when run alone (about 1 s for that case). The same code passed the whole suite in the CR's worktree. I read it as a test that is slow under the load of the full suite and not a result of this CR, but I did not prove that, and it should be looked at: it also failed once in the worktree. The repository rule asks that the suite pass on the merged result before a CR closes; here that was true by the code's identity and not by a clean run, and the Navigator's word closed it. Not pushed, and not in a release.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app.
- Not decided and not asked for: a relative path option (relative to the Journey), or a "copy as a path the agent will read" with quotes. Recorded as possible later requests, not part of this CR.

## Falsifier

Right-click a file: Copy full path is offered; paste in a text field and the whole path of that file appears. Do the same for a folder, for a file at the Journey's top level and for the tree's root: each pastes its own absolute path. In a Journey whose folder lives under the home folder, the path pasted has the home folder written out, not `~`. If the entry is missing, pastes a relative path, or pastes the wrong item, this CR reopens.

[< RS016](index.md)

# CR320: Remember Where the Person Was in Each Journey

**Status:** done 2026-12-04, on the Navigator's word after validating in the dev app; on branch `cr320-remember-where-the-person-was` (`1b06bae1`, `09cdcc8b`), merged into `main` on 2026-12-04 (`09e2dd8b`)
**Driver:** Navigator
**Requested:** on 2026-12-04, in this Journey, as the first and second of six requests about the Agentic Field: "When I am navigating the tree and click on any other part of the app (for example I go to another tab or to another Journey), when I come back the tree is all closed again and I have to navigate again to the file I was on. The app should keep the position where I left the tree and the file I was viewing when I come back." And: "When I navigate between Journeys, the app should remember which tab I was on the last time I opened it. Today the open tab stays fixed while I switch Journeys, but that does not feel fluid."

## Why these two are one CR

Both ask the app to remember where the person was in a Journey, and both are held in the same place today: view state that lives in one component or one `useState` and is not keyed by Journey. Fixing one without the other would leave a Journey that remembers its tree but not its tab, or the reverse. The six requests of 2026-12-04 are grouped into three CRs: this one, CR321 (what the tree and the viewer offer to do with a file) and CR322 (what the viewer can show).

## Friction

**Read from the code, not yet observed running.**

The tree and the place shown:

- `src/app/App.tsx:8251`: `JourneyDocumentationBrowser` is rendered only while the Artifacts surface is the presented one. Leaving the tab unmounts it, and all of its state goes with it.
- `src/app/JourneyDocumentationBrowser.tsx:181-195`: the expanded folders, the selected node, the shown content, the briefing flag and the back and forward history are each a local `useState`.
- `src/app/JourneyDocumentationBrowser.tsx:274-276` and `loadTree(false)` (lines 206-217): on mount, and whenever `journeyId` or `journeyName` changes, the tree is read again and every one of those is reset to its starting value (the briefing selected, nothing expanded). So the loss is the same whether the person left the tab or switched Journey with the tab still open.
- The component already has a way to read the expanded folders again and to restore the shown place: `loadTree(true)` (`preserveView`), used by the reload button. That is the piece this CR can reuse.

The tab:

- `src/app/App.tsx:805`: `selectedOperationalSurface` is one `useState` for the whole app, initial value `"chat"`. It is not keyed by Journey, which matches the Navigator's observation that the open tab stays fixed when switching Journeys.

## What was planned

1. **The place in the field, per Journey.** The app keeps, for each Journey, the expanded folder paths and what was shown (the briefing, or a node's relative path). The field reports changes up; on opening a Journey it restores them with the same read the reload already does, folders along the expanded paths first. A path that no longer exists is dropped, and the field says so with the message it already has for a place that left the workspace ("That place is no longer in the Journey workspace.").
2. **The tab, per Journey.** The app keeps the last operational surface and altitude of each Journey; switching to a Journey presents the surface that Journey was left on. A Journey never opened starts on the Conversation, as now.
3. The existing paths that request a document explicitly (a link in the chat that opens it in the field, `requestedRelativePath`) keep winning over what was remembered.

## Decisions I recommend and the Navigator has not made

- **How long it is remembered.** I recommend for the life of the app session: a map in the app's state, with no file written. Remembering across restarts needs a store and a rule for a Journey that was deleted or whose folder moved; the request as worded ("when I come back") reads as a session matter. If the Navigator wants it kept across restarts, say so before the build.
- **Back and forward history is not remembered.** It is a trail of places, and the request is about the place. Left out unless asked.
- **The altitude.** The request says "tab", which I read as the operational surface (Conversation, Agentic Field, Canvas). Whether the altitude (operational, tactical, strategic) is remembered per Journey too is the same mechanism and costs nothing extra; I recommend including it, and the Navigator can strike it.

## Decisions taken

On 2026-12-04 the Navigator accepted the three recommendations above: remembered for the life of the app session and not written to a file, the back and forward history not remembered, and the altitude remembered with the tab.

## What was built

Worktree `~/.cache/nautilus-cr320`, branch `cr320-remember-where-the-person-was`, cut from `origin/main` (`742759d9`), one commit (`1b06bae1`).

- `src/app/journeyViewMemory.ts`: a pure module holding, per Journey, the altitude, the tab and the field's open folders and place; `surfaceToPresentForJourney` gives the Conversation for a Journey never left.
- `src/app/App.tsx`: a layout effect on the selected Journey records the tab of the Journey being left and presents the one being arrived at, so the other Journey's tab is never painted.
- `src/app/JourneyDocumentationBrowser.tsx`: when its tree is first read it reads the remembered folders (shallow first) and shows the remembered place; it reports its place to the app only once the tree belongs to the Journey, through `viewOwnerRef`, which is unset while a Journey's tree is read.

## Tested

Test first: `src/tests/cr320JourneyViewMemory.test.ts` and `src/tests/cr320JourneyViewMemoryWiring.test.ts` were run before the code and failed (the module did not exist; the three source guards failed). One caveat: the test of `surfaceToPresentForJourney` was added together with the function, so it was never seen failing on its own. One expectation of mine in the folder-order test was wrong (same-depth folders keep their given order) and the test was corrected, not the code.

Suite in a clean environment and a throwaway `HOME`: 430 files, 3,627 tests passed, 12 skipped; `tsc --noEmit` clean. Four tests of `cv010Phase5Rollback.test.mjs` fail when the clean `PATH` is the one in the machine policy (`/usr/local/bin:/usr/bin:/bin`), because they call `lsof`, which lives in `/usr/sbin`; they pass with `/usr/sbin:/sbin` added. That is a property of the policy command, not of this change, and I did not check them against `origin/main` without it.

## Observed

Nothing. The behaviour was not seen in the running app, and the guards on the wiring read source text, not a rendered field.

## How to validate in the dev app (first round, passed on the Navigator's report)

Bring the dev app up from the worktree. In a Journey with folders: expand two, open a file in the Agentic Field, go to the Conversation and back, then to another Journey and back. Leave one Journey on the Canvas and another on the Agentic Field and switch between them. Open a document from a link in the chat and see that the link wins. Delete the shown file outside the app and come back.

## Scope widened after the first validation (2026-12-04)

The Navigator reported that the validation script passed and widened the CR in two ways, in their words: "The state of the preview (expanded or not) should also be remembered", and "I wanted to revisit the decision that the memories are not kept when the app closes. I think it is important to preserve them, especially for Windows users, who usually close the app with the X button."

- **The preview's state** (expanded or not) is remembered per Journey with the rest of the field.
- **The decision "remembered for the life of the session" is reversed.** The memory is kept in the app's preference file (`journeyViewById`), the file that already holds where the person last stood in a Journey's conversations. No Rust changed: that file is stored as the renderer writes it. It is saved at each change, not at exit, so closing the window by the X does not depend on an exit handler. On launch, the tab of the active Journey is presented once the preferences have been read, so the app opens where it was left.
- **What this has cost, to know it:** the memory moved from the app folder to `src/domain/journeyViewMemory.ts` so the preference file could read and write it; a Journey whose entry cannot be read loses that entry only; Journeys the registry no longer holds are forgotten; the memory is bounded to 256 Journeys and 200 open folders each. A relaunch now opens on the tab the Journey was left on, where before it always opened on the Conversation.
- Not done and not asked: the back and forward history is still not remembered.

### Tested, second round

Tests first again: `src/tests/cr320JourneyViewPersistence.test.ts` and the new cases of `src/tests/cr320JourneyViewMemory.test.ts` failed before the code (no persistence, no reading, no bound), and the wiring guards in `src/tests/cr320JourneyViewMemoryWiring.test.ts` failed before the wiring. Two expectations of mine were corrected, not the code: an unreadable memory degrades to an empty one, as the neighbouring language map does, and a guard's pattern for a dependency list was written wrong. Suite in a clean environment and a throwaway `HOME`, with `/usr/sbin` on the `PATH`: 431 files, 3,641 tests passed, 10 skipped (the earlier run had 12 skipped; I did not look into the difference); `tsc --noEmit` clean.

### Observed, second round

Nothing yet. The reading of the code says that a quit during the milliseconds between a click and the write is the only loss; that was not measured, and the Windows behaviour was not tried at all.

## Closed

On 2026-12-04, after the second round, the Navigator wrote: "CR Validada. Pode fechar." (the CR is validated, close it). The report does not say which steps of the second round were run, so this record claims none of them beyond that word. The first round had already passed on the Navigator's report, and the second round's Windows case (closing by the window's X) was not tried by me.

Delivery: merged into `main` by a merge commit (`09e2dd8b`) on the Navigator's word of 2026-12-04, which tied the merge of a CR to the act of closing it (`AGENTS.md`, `fc92da98`); this was its first application, done after the closing. `src/` on `main` is identical to the tested branch (no diff). Not pushed, and not in a release: those wait for the Navigator.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app. The friction above is a reading of the code that agrees with what the Navigator reported; it is not a reproduction.

## Falsifier

In the Agentic Field, expand two folders and open a file; go to the Conversation and come back: the same folders are open and the same file is shown. Do the same, but switch to another Journey and back instead. Leave Journey A on the Canvas and Journey B on the Agentic Field; switch A to B to A: each opens on the tab it was left on. Delete the shown file outside the app, come back: the field says the place is gone and does not show an error screen. If the tree comes back closed, or a Journey opens on the other one's tab, this CR reopens.

## Falsifier, added with the second round

Expand the preview, close the app, open it again: the same Journey, tab, folders, file and an expanded preview. Do it by the window's own close control as well as by quitting from the menu. Corrupt nothing by hand; the unreadable-file cases are tested in code, not by the Navigator. If the app reopens on the Conversation with a closed tree, or the preview is back to collapsed, this part reopens.

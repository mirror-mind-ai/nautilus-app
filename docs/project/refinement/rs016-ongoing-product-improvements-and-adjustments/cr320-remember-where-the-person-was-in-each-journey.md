[< RS016](index.md)

# CR320: Remember Where the Person Was in Each Journey

**Status:** planned 2026-12-04; read against the code, nothing built and nothing run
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

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app. The friction above is a reading of the code that agrees with what the Navigator reported; it is not a reproduction.

## Falsifier

In the Agentic Field, expand two folders and open a file; go to the Conversation and come back: the same folders are open and the same file is shown. Do the same, but switch to another Journey and back instead. Leave Journey A on the Canvas and Journey B on the Agentic Field; switch A to B to A: each opens on the tab it was left on. Delete the shown file outside the app, come back: the field says the place is gone and does not show an error screen. If the tree comes back closed, or a Journey opens on the other one's tab, this CR reopens.

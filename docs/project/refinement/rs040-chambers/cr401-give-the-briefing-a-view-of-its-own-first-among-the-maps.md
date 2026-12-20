[< RS040](index.md)

# CR401: Give the Briefing a View of Its Own, First Among the Maps

**Status:** done 2026-12-20; merged as `86a23433` (code `f672186e`)
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** merge `86a23433` into `main`
**Requested:** on 2026-12-19, in the RS040 exploration: the briefing becomes one of the maps, independent of the Field's tree of files, because they are different concepts; the Briefing comes first.

## Friction

The briefing lives inside the Agentic Field: since CR260 it is the Field's home, a ◈ button in the Field's navigation, and the Field's history records it as a place of its own (`JourneyDocumentationBrowser.tsx`, `place.kind === "briefing"`). Settings describes the Agentic Field as "the Journey's briefing and the files in its workspace" (`ExtensionsSettings.tsx`). So two different things share one view: the briefing is the Journey's identity layer in the Mirror, the text the agent reads every turn; the Field is the working folder on disk.

## What Is Known

Read in the code on 2026-12-19, not run.

- Turning the Agentic Field off in Settings hides the briefing with it.
- The briefing is written by the Mirror (`mirror identity set journey`) and by the setup message (CR375); the Field shows files the agent and the person write in the folder. Their data and their lives differ, which is the criterion RS040 uses to tell views and chambers apart.
- The framework's Agentic Map lists the Journey's description first, which is why the Briefing opens the row of Maps ([RS040](index.md#the-model-navigator-2026-12-19)).

## Not Known

Whether the Briefing has a switch in Settings or is always shown, since the agent reads it every turn (CR393); what the Field opens on once the briefing leaves it (the folder's root, or the last place); whether a Journey with no registered folder shows the Briefing and a Field that says it has no folder; what happens to Field history entries that point at the briefing; whether the "Set up this Journey again…" action that sits with the briefing moves with it.

## To Plan When It Is Pulled

Add the Briefing as the first view of Maps with its own persisted id, move the briefing reader out of the Field (the ◈ button and the history place), and let the Field open on the folder. Test first, keeping the existing ids, and leave the grouping to CR395.

## Pulled (2026-12-19)

Read in the code before building: the Field keeps the briefing as a state (`briefingSelected`, starting `true`), a ◈ button in its navigation, a `briefing` place in its history and in the remembered view (`journeyViewMemory.ts`), a reader (`BriefingDocument`) with the "Set up this Journey again…" action, and the reload that asks Mirror again. The reading of the briefing in `App.tsx` is already tied to the Field's surface (`artifactsSurfaceSelected`). Proposed answers to the open questions, awaiting the Navigator: no Settings switch (Mirror's data, as the Memory); the Field opens on the folder's root; a Journey without a folder shows the Briefing and a Field that says it has no folder; old remembered `briefing` places are read as the root; "Set up this Journey again…" moves with the briefing.

## Built (2026-12-19)

The Navigator accepted the five proposed answers. Test first: `src/tests/cr401BriefingView.test.tsx` (8), failing before the change.

- **A view of its own:** surface id `briefing` (label "Journey Briefing", ◈), first after the Conversation, with no Settings switch; the panel is `src/app/JourneyBriefingPanel.tsx` (the document, the check, "Set up this Journey again", a quiet line "Kept by Mirror for this Journey, not a workspace file" and a reload of its own). The reading of the briefing follows the new view as well as the Field's.
- **The Field:** no ◈ button, no briefing place, no briefing path; it opens on the folder's root (`startFieldHistory` starts on `ROOT_PLACE`), and a remembered `briefing` place is read as the root. The Field's reload no longer asks Mirror for the briefing. Settings describes the Agentic Field as the files in the workspace.
- **Tests moved:** the tests written against the Field's briefing props now draw the new panel through `src/tests/support/briefingSurface.tsx`; the Field tests that asserted the ◈ button, the briefing path and the briefing as the starting place say the opposite now.
- **Journey without a folder:** not changed by this CR; the Field says what it said before (its tree read fails with its own message). Not looked at in the running app.

Suite in a clean environment: 480 files, 4162 tests passed. `npm run build`: passed. Not seen running by the agent.

### Iteration 1 (2026-12-19): the same continuity as the other views

The Navigator saw the Briefing differ in design from the other tabs, the problem CR394 had with the Memory. It was drawn as a centred 52rem column under a title ("Journey Briefing") the tab already says, with a bordered card for "Set up this Journey again". Now it takes the Memory's and the Canvas's frame: the same inset and scroll, a header line with the reload, content left-aligned over the whole width, no title, no card (the setup action is a quiet block). The Field keeps its own frame (tree and viewer), which is what it is. Test first in `cr401BriefingView.test.tsx`. Suite: 480 files, 4163 tests; build passed. Not seen running by the agent.

## Closed (2026-12-20)

The Navigator restarted the dev app after the first iteration's change was not showing, saw the Briefing right beside the other views, and said the CR was validated; he did not report the walk-through step by step. Merged with `git merge --no-ff` as `86a23433`; on the merged result the build passed and the suite passed twice (480 files, 4163 tests). Not reported as seen: the Field opening on the folder after a restart, the Journey without a folder, a Journey with the extensions off, the light themes and the compact layout.


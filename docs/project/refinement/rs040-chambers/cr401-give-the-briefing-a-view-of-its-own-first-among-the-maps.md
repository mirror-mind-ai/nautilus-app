[< RS040](index.md)

# CR401: Give the Briefing a View of Its Own, First Among the Maps

**Status:** in_progress 2026-12-19; pulled, worktree cut, nothing built yet
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `cr401-briefing-as-a-view`, worktree `~/.cache/nautilus-cr401`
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


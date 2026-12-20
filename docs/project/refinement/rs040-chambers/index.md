[< Refinement Workbench](../index.md)

# RS040 - Chambers

**Status:** active, CR394, CR395, CR401 and CR402 done, CR393 in progress and two CRs captured; the model was decided with the Navigator on 2026-12-19, in an exploration

## Framing

Opened on 2026-12-19 by the Navigator to adopt the concept of chambers: the Settings extensions become chambers, the views are named and grouped, the Journey Memory leaves a menu for a view, the canvas can be written in HTML, and the agent is taught the canvas the way it is taught the Journey setup. The word already stood in the product principles (the app grows by vertical semantic chambers) and on the site, with no definition in the app. Each CR is a change to what exists, none a new capability.

## The Model (Navigator, 2026-12-19)

Decided in an exploration the same day, before anything was built. It replaces the first reading of the request, in which the Journey was itself a chamber.

- **The app is the shell; it keeps its form while the capacity to realize and to generate value grows.** A chamber is a capacity the app has grown, not a stage of a method. The site had mapped the chambers onto the Nautilus framework's concepts (Mission, Delivery, Evidence…); the framework itself calls a chamber what each Realization adds.
- **The Journey is not a chamber; it is the field where chambers grow.** Chambers are always chambers of a Journey, and they are told apart by the nature of their data.
- **The first chamber is Maps.** Its views are partial maps of the same Journey, none of them the territory, in this order: **Briefing** (what the Journey says of itself, the text the agent reads every turn), **Field** (the working folder), **Canvas** (the drawing the agent keeps) and **Memory** (what the Mirror remembers of it). The name follows the framework's Agentic Map, which lists the Journey's description first. The Navigator chose Maps over Map and Journey Maps.
- **Mission and Delivery will be the next chambers,** with views of their own, because their data will be entities extracted from Ariad's structured data and kept by the Mirror. Ariad is not a chamber: it is the method conducted inside one. The Ariad surface, hidden today (`journeySurfaceAvailability.ts`), stays out of the row.
- **The views are always in reach.** The row of views is always visible, so any view is one click from the Conversation. While Maps is the only chamber it is a caption over its views, not a tab, because a switcher with one choice offers none; when a second chamber arrives, the caption becomes a tab in a row of chambers and the row beneath shows the views of the chosen one. In the compact layout the row folds to the current view and unfolds on hover, on keyboard focus and on click. *(Superseded on the screen, 2026-12-20, CR395: two drawings that grouped the views, a caption and then a chamber tab with a drawer, were refused. While Maps is the only chamber the row groups nothing: one row, short names, ordered by use: Conversation, Field, Canvas, Memory, Briefing.)*
- **The Conversation is the passage,** beside the chambers, not one of them.
- **Personas and identity are not chambers.** A persona crosses Journeys; it will open views of its own (Conversation, Prompt, Settings with a history of where it was used), which is CV-015's to design. Identity (ego, self, shadow) belongs to the person and stays out of sight until it is sought.
- **Persisted ids do not change** (`artifacts`, `canvas`, and the stored extension keys); only labels and drawing do, unless a migration is chosen.

CR396 and CR397 (the canvas in HTML, and teaching it) do not depend on the model; they are a separate track, with the safety decision first.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 393 | [CR393](cr393-call-the-extensions-chambers-in-settings.md): Call the Extensions Chambers in Settings | in_progress | built on its branch: one switch for the Journey Chamber, off by default, a switch per view kept underneath |
| 394 | [CR394](cr394-journey-memory-as-a-view-beside-field-and-canvas.md): Journey Memory as a View Beside Field and Canvas | done | merge `388075d7` |
| 395 | [CR395](cr395-group-the-journeys-views-as-maps.md): Group the Journey's Views as Maps | done | merge `1bbba8ee` |
| 396 | [CR396](cr396-write-and-render-the-canvas-in-html.md): Write and Render the Canvas in HTML | captured | a safety decision comes first |
| 397 | [CR397](cr397-teach-the-canvas-to-the-agent-by-an-idempotent-message.md): Teach the Canvas to the Agent by an Idempotent Message | captured | after CR396, on the model of CR375 |
| 402 | [CR402](cr402-give-the-journey-memory-an-overview-before-its-list.md): Give the Journey Memory an Overview Before Its List | done | merge `b10f9698` |
| 401 | [CR401](cr401-give-the-briefing-a-view-of-its-own-first-among-the-maps.md): Give the Briefing a View of Its Own, First Among the Maps | done | merge `86a23433` |

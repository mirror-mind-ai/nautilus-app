[< RS038](index.md)

# CR388: Load Earlier Chapters One at a Time

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS038: loading earlier history brings everything at once and cannot be navigated.

## Friction

A Journey opens on its current chapter. To read before it, the person asks for earlier history and the whole earlier part of the generation comes into the conversation at once. A long Journey becomes one long surface that is hard to move through and slow to draw, and the person cannot ask for only the chapter they want.

## What Is Known

Read in the code on 2026-12-19, not run.

- The surface has two extents, `PiTranscriptScope = "complete" | "current_segment"` (`journeyThreadStorage.ts:92`). Earlier history means widening from the current segment to the complete branch (`App.tsx`, `loadedHistoryScopeRef`, CR114); there is no step between them.
- The chapter index (`ChapterIndexPanel.tsx`, CR080) lists the chapters from the Segment manifests the compactions wrote, but a chapter that is not loaded can only be reached by "Load earlier history", which loads all of them.
- Search says how many earlier chapters it does not cover and offers the same button (`ConversationTranscript.tsx`).

## Not Known

Whether the chapter's own text can be read on its own from the Segment files or only from the Pi branch; how a chapter should sit among the loaded ones (above the current one, or in a reader of its own); what search should cover once chapters load separately; how it behaves in a Journey with many chapters.

## To Plan When It Is Pulled

Measure first how long a real long Journey takes to widen and what it costs to draw. Then a way to ask for one chapter from the chapter index, test first, keeping the loaded extent a single value the reprojection paths reproduce (CR114).

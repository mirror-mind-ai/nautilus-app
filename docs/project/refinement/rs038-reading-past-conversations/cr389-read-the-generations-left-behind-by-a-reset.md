[< RS038](index.md)

# CR389: Read the Generations Left Behind by a Reset

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS038: after Reset agent context the earlier generations stay behind and cannot be loaded.

## Friction

Reset agent context keeps the Conversation and makes a new generation, so the agent starts without the earlier context. The earlier generations are kept, but the person has no way to open and read them, so what was said before a reset is out of reach from the app.

## What Is Known

Read in the roadmap and the code on 2026-12-19, not run.

- CV-008.DS-004 records that Reset preserves the selected Conversation and the prior generation while creating a fresh one, after explicit disclosure. A Journey's thread has append-only generations and exactly one ready generation is active (`three-body-conversation-reconciliation.md`).
- Resume loads only the active generation's Pi transcript (`pi-local-process-boundary.md`). The chapters and Segment manifests belong to one generation each (`conversationSegmentProjection.ts`).
- Reading a past generation is a different act from CR388: it is another transcript, with its own chapters, and it must not enter the conversation the agent reasons over.

## Not Known

Whether every generation's Pi session file and Segment manifest still exist for old Conversations; how the person finds a generation (a list on the Conversation, a divider where the reset happened); whether it is read-only and apart from the active surface, as it seems it should be; how deletion of a Conversation (CR363) treats the generations it keeps; whether the agent may be given an earlier generation on request, which would be its own decision.

## To Plan When It Is Pulled

Check what exists on disk for an old Conversation with resets. Then a read-only view of one earlier generation, reached from the Conversation, never merged into the active one, test first. Reading it with the chapters of CR388 comes after both exist.

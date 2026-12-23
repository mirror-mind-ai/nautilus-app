[< Parent](../index.md)

# CV-015.DS-005.US-3 - See What Mirror Learned With a Persona

**Status:** ✅ Done: validated on 2026-12-23 and merged as `2abe8895`. Built: on 2026-12-22: `5619c55a`, census `971702b5`
**Type:** User Story

---

## User Story

In order to see what a Role has helped me learn, wherever it answered,
As the Navigator,
I want the persona's Memory to show the memories Mirror keeps with it,
So that what DS-004 left coming soon shows what is really there.

## Outcome

The app's host gains `listPersonaMemories`, the twin of `listJourneyMemories`, by the persona's exact id, newest first, at
most 100, with counts by type, through a new Tauri command (D9). The Memory view draws them as a Journey's does, each with
its Journey by name or `No Journey`, marked `At the desk` when born in one of the persona's own conversations, and opening
the conversation it came from. It reads on opening and on ↻, under the Field Chamber. No Core change. The manual's Memory
question is rewritten, with its pair.

## Acceptance Behavior

```text
Given the Strategist with memories under Journeys and from its own conversation
When the Navigator opens its Memory
Then each shows its Journey, those from its desk are marked, and Open the conversation leads where it was learned

Given a persona with no memories
When the Navigator opens its Memory
Then the appendix's empty words show

Given a memory whose persona is an old id
When any persona's Memory opens
Then it is not shown
```

## Scope

- `listPersonaMemories` in `mirror-host/host.mjs`, its command in `src-tauri`, its tests on a throwaway database.
- The view, the tag, the marker and the way back; the coming-soon words go.
- The manual's rewritten question and its pair.

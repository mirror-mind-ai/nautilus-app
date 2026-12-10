[< RS016](index.md)

# CR365: Let Activity Replace Recent, and Open a Journey's Conversations There

**Status:** captured 2026-12-10; read against the code, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-10, in this Journey: "remove the Recent tab, it is redundant with Activity" and "have in Activity the same expansion of a Journey to see its conversations that Recent, Pinned and Tree have (showing the conversations of the last hours without expanding stays)."

## Friction

**Read from the code (2026-12-10), not observed.**

- `src/app/App.tsx` (the sidebar's view buttons): four views, Activity, Recent, Pinned and Tree. Activity passes `flattenJourneyRegistry(journeyRegistry)` (or the search results) to `JourneyActivityList`, so it already lists every Journey: Need you, Working, then Idle ordered by last work (`groupJourneyActivity` in `src/domain/journeyActivity.ts`). Idle is the Recent list with the Journeys in motion lifted out of it.
- A Journey row in Recent, Pinned and Tree has a disclosure (`journey-conversation-toggle`, kept in `expandedConversationJourneyIds` and saved in the preferences) that lists every conversation of the Journey. Activity has none: under a row it draws only CR301's lines, the conversations in motion and those a turn was sent in during the last 24 hours (`activityConversationsOf`).
- So, to reach an older conversation, the person leaves Activity.

## What would be planned

1. Remove the Recent view; a saved preference that names it opens Activity.
2. Give an Activity row the same disclosure and the same saved expansion as the other views. Closed, the row keeps CR301's lines; open, it lists the Journey's conversations, with those in motion keeping their state. To decide with the Navigator: whether the open list repeats the CR301 lines or absorbs them.
3. Tests first: the list of views, the migration of the saved view, the disclosure in Activity, and CR301's rule unchanged when closed.

## Not Done

Nothing built. Pins are CR366; the Tree's name, the search and the personas are CR367.

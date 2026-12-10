[< RS016](index.md)

# CR365: Let Activity Replace Recent, and Open a Journey's Conversations There

**Status:** done 2026-12-10 (Navigator); merged into `main` as `84bb72ee` (code `ea848e2a`)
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

## Decisions (the Navigator, 2026-12-10)

- What is pinned is a Journey, not a conversation. A pinned Journey keeps, under its row, the conversations of the last hours, and has the same disclosure every Activity row has.
- A pinned Journey in motion is listed once, in the pinned block; its state is said on its own row.
- The pinned block has no heading; each of its rows carries the ◆ mark.
- An open row's full list takes the place of the last hours' lines; what is in motion keeps its mark there.
- The pin order is dragged in the pinned block of Activity; Pin, Unpin and the moves stay in the Journey's menu.
- One branch for CR365 to CR367, one commit each, validated together in the dev app. Built in the order CR365, CR366, CR367 (not the CR367-first order first proposed), so the views' state was rewritten once, not three times.

## Built

- `src/app/sidebarView.ts`: the full sidebar's view is one choice, `activity` or `journeys` here (CR366 dropped `pinned`, CR367 added `personas`). It is kept per runtime channel in the renderer's storage (`mirror-desktop:sidebar-view:v1`), never in the Journey preferences file, and opens on Activity when nothing valid was saved: the old Activity flag is not read, because its "off" could have meant Recent.
- `src/app/App.tsx`: no Recent button. The recent order is now only the compact sidebar's (icons); the Journeys view is the tree. The Journey list's own time and state words, which only Recent showed, are gone: Activity says both.
- `src/app/JourneyActivityList.tsx`: each row has the Journeys view's toggle, in the same remembered set of open Journeys. Closed, CR301's lines stay; open, the Journey's full list (`renderJourneyConversations`, shared with the Journeys view) takes their place.
- Tests: `src/tests/cr365ActivityReplacesRecent.test.tsx`, written first and seen failing; earlier tests that named Recent or the Activity flag rewritten to the new rule. Frontend suite on the branch head: 460 files, 3927 passed, 11 skipped; `npm run build` ok. Rust untouched, not run.

## Closed

Validated by the Navigator in the dev app on 2026-12-10, together with CR365 to CR367, and closed on their word ("pode fechar a CR365 a CR367"). Merged into `main` with `git merge --no-ff` as `84bb72ee`. On the merged result the frontend suite passed in a clean environment (460 files, 3927 passed, 11 skipped), with `tsc` and `npm run build` clean; the Rust suite was not run, as no Rust file changed. The branch `cr-365-367-sidebar` and its worktree were removed. Not pushed, not released.


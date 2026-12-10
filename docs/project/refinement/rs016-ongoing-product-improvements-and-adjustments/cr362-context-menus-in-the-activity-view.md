[< RS016](index.md)

# CR362: Context Menus in the Activity View

**Status:** done 2026-12-09 (Navigator); merged into `main` as `b99d1820` (code `33678bf5`)
**Driver:** Navigator
**Requested:** on 2026-12-09, in this Journey: "A aba de Activity está sem menu contextual (botão direito). Proponha que menus devem ser oferecidos para o usuário que clica com o botão direito em journey ou conversas."

## Friction

**Read from the code (2026-12-09), not observed in the dev app.**

- `src/app/JourneyActivityList.tsx`: the Journey row has `onContextMenu` and the keyboard route (`ContextMenu`, `Shift+F10`), calling `onOpenMenu`. In `src/app/App.tsx` the list is drawn with the same Journey menu as the tree (`JourneyItemContextMenu`: pin or unpin, move inside the pinned, Edit, Create, Move, Delete). So the code says the Journey row is served; whether it opens as drawn is for the first run in the dev app, and if it does not, that is a defect inside this CR.
- The **conversation lines** under a Journey row (CR301) have `onClick` and the selection keys and **no** `onContextMenu`. Right-click on them does nothing from the app's side. This is the gap the Navigator saw.
- The conversation menu exists elsewhere: `src/app/ConversationEntryContextMenu.tsx`, opened from the list of conversations in `src/app/FocusedConversationSidebar.tsx` (Rename, Hide from List or Reveal, Hide Other N, Delete for Desktop conversations; Continue in new Desktop Conversation, Continue in Terminal, Rename in Mirror for Mirror history).
- **Why it cannot simply be reused:** the handlers that menu calls in `App.tsx` (`requestConversationRename`, `requestDesktopConversationDeletion`, `confirmDesktopConversationDeletion`) act on `selectedJourney` and refuse while the selected Journey is busy or compacting. A line in the Activity may belong to a Journey that is not the selected one, and may be in motion.
- A line is built from the record of worked conversations and from what is in motion (`activityConversationsOf`, `src/domain/journeyActivity.ts`), not from the catalog. It has `threadId`, `title`, `status`; it has no catalog entry in hand.

## Proposal: which menus

**On a conversation line** (the missing one). Few items, each one something that is about this conversation and can be done without leaving the Activity:

1. **Open** (the same as the click, for the person who right-clicks first).
2. **Rename Conversation…**, with the dialog that already exists.
3. **Delete Conversation…**, behind the same confirmation list as today, in the danger style after a separator, **disabled with its reason while the conversation is in motion** (the same refusal the sidebar gives).
4. Not offered here: Hide from List. It acts on the sidebar's list, and what it would do to a line of the Activity is not a thing the person can predict. If the Navigator wants a way to take a line out of the Activity, that is a separate item with its own name.

**On a Journey row.** Keep what exists, and decide whether to add:

- **Open Journey** (select, as the click does) at the top, so the menu begins with the plain act.
- **New Conversation** in that Journey, if the app has the act for a Journey that is not the selected one. Not read yet; it enters only if the route exists.
- Nothing about the Journey's folder or files here: that belongs to the Agentic Field.

**Same on both:** the keyboard route (`ContextMenu`, `Shift+F10`) and the focus return, as the two existing menus do; the same visual component, so the three look like one family.

## What would be planned

1. **Settle with the Navigator** the list above, mainly the Hide question and New Conversation.
2. **Make the handlers carry the Journey:** rename and delete take a `journeyId` and a `threadId`, not the selected Journey. Measure first what in them reads `selectedJourney` and what the refusals (busy, compacting) should read for a Journey that is not selected.
3. **Tests first:** the line opens its menu by right-click and by key; the items per state (idle, in motion); Delete disabled while in motion; the Journey of the line, not the selected one, is what is acted on; the Journey row's menu opens in the Activity.
4. **Validate in the dev app:** right-click a line of the selected Journey, then one of another Journey, then one in motion; and the Journey row.

## Decided (Navigator, 2026-12-09)

Accepted: Open, Rename and Delete on a conversation line; **no Hide**; **New Conversation** on a Journey row (with Open Journey at the top). Open Journey and New Conversation also appear in the same menu when it is opened from the sidebar's Journey list, because it is one component.

## Built and validated

Suite 454 files / 3883 tests and the build pass in a clean environment. The test file is `src/tests/cr362ActivityContextMenus.test.tsx` (seen failing first). Delete now carries the Journey of the line and takes the line out of the worked record so it does not outlive the conversation; rename validates and updates the catalog of the line's Journey. Two older source-shape assertions (CR308, CR135) were updated to the new wording of the same rule. Validated by the Navigator in the dev app, step by step: the line's menu opens by right-click; Rename on a line of another Journey; Delete on a line of another Journey (the dialog opened, and the confirmation failed with the 0.3 line's refusal, see CR363, so the line leaving the Activity after a delete was not observed); Delete refused in motion; the Journey row with Open Journey and New Conversation…. Suite after the merge: 456 files / 3885 tests; build passes.

## Not Done

Deleting a conversation itself, which the 0.3 line refuses (CR363). The menus keep offering Delete, as the sidebar does, by the Navigator's decision. Out of scope: new acts that do not exist today (archive, pin a conversation), a menu on the Activity's group headings, and any change to the tree's or the sidebar's menus.

## Falsifier

If the Journey row's menu does not open in the Activity, the friction is larger than read here and begins there. If the app already refuses nothing for a Journey that is not selected, the handlers need less change than planned.

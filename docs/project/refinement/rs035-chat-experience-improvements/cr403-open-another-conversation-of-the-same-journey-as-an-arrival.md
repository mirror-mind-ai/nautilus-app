[< RS035](index.md)

# CR403: Open Another Conversation of the Same Journey as an Arrival

**Status:** done 2026-12-20; validated by the Navigator in the dev app ("a correção funcionou, está validado"); merged as `9d1b5b80` (code `051ec8d7`); not yet in a release
**Difficulty (estimated):** small, now that the cause is read and the change is built; what is left is the Navigator's validation
**Driver:** Navigator
**Delivery:** `main`, merge `9d1b5b80`
**Manual:** none: the manual's only page is installing and updating; no page describes opening a conversation yet
**Requested:** on 2026-12-20, by the Navigator, in production (v0.4.0-alpha.43 on macOS): "quando navego para algumas conversas a animação de carregando não aparece. Também acontece frequentemente de a conversa abrir deslocada do fim (às vezes no início). Não consegui simular o mesmo comportamento ao navegar entre journeys, só ao navegar entre conversas." After the investigation: "Abra a CR para tratar a troca de conversa como chegada: carregando visível e abertura no fim. Teste antes, em worktree, sem release."

## Friction

**Observed by the Navigator in alpha.43 on macOS; the cause read in the code and the scroll part measured in WebKit, not reproduced in the app.**

- **No loading on some conversations.** Opening a conversation shows no loading state; for a moment the conversation area is empty, or shows the surface of an empty conversation.
- **The conversation opens away from its end.** Often somewhere in the middle, sometimes at its start.
- Neither happens when the person goes to another Journey; only between conversations.

## Cause (read in the code of v0.4.0-alpha.43, 2026-12-20)

Inside one Journey the app treated a change of conversation as the same view refreshing, not as an arrival. Two rules took the Journey as the unit, where the unit is the conversation:

1. **The rule that keeps a ready conversation on screen compared only the Journey.** `shouldPreserveReadyJourneyConversation` (`src/app/journeyNavigationCoordinator.ts`) answered yes whenever the conversation on screen belonged to the selected Journey and its thread was ready. It was written on 2026-09-10 (`c928237a`) so that an authority refresh would not flash the loading state. Within one Journey it always answered yes, so the restore in `App.tsx` never set the thread to `loading`, and `JourneyOpening` ("Opening ‹Journey› · Reading the conversation…") was never shown. Since 2026-09-18 (`514f7da5`), `deriveJourneyNavigationPresentation` drops a loaded conversation that is not the selected one, so while the next one was read the screen held no messages: `EmptyDesktopConversation`, or `JourneyArrivalSurface` for the Journey's own conversation, stood in for a conversation that was not empty. That is the missing animation, and "some conversations" are those of the Journey already open.
2. **The following of the end was re-armed only when the Journey changed.** `nextConversationAutoFollow(…, { type: "journey_changed" })` ran in an effect on `selectedJourney` alone. A conversation opened in the same Journey inherited the following of the one left. A person who had read above the end of the one they left had the following off, so nothing took the next one to its end.

**Measured in WebKit (the system's WKWebView on macOS 26.6.2), with the real `conversationEndFollower.ts` and `conversationAutoFollow.ts` of alpha.43, wired as `App.tsx` wires them, in a page that replaces a long conversation by another.** A simpler hypothesis fell first: WebKit does fire a scroll event when shrinking content pulls the position up, so the empty surface's clamp to 0 re-arms the following when it is laid out before the next conversation arrives. The outcome then depends on the conversation left and on how fast the next one is read:

| Conversation left | Next one read | Opens at |
|---|---|---|
| at its end | slow, fast, or held by the runtime | the end |
| read above its end | slow (the empty surface is laid out first) | the end |
| read above its end | fast (within the same frame) | **the start** |
| read above its end | held by the runtime (no empty step) | **the middle**, at the height the other was left |

That fits "often away from the end, sometimes at the start", and its intermittence. A change of Journey never showed it: it re-armed the following and set the thread to `loading`, which hides the scroller, so the next conversation always arrived at a fresh scroller that follows its end.

Both rules are older than alpha.42 and alpha.43; CR376 did not introduce them.

## Built (2026-12-20)

On the branch `cr403-open-a-conversation-as-an-arrival`, commit `051ec8d7`, test first (`src/tests/cr403ConversationArrival.test.ts`: six of its nine tests failed before the code; the other three pinned what had to stay):

- **The preserve rule asks about the conversation.** `shouldPreserveReadyJourneyConversation` also takes the selected thread (`selectedThreadId`, the Desktop Conversation's thread or the Journey's root thread), the conversation on screen (`currentConversationId`) and the threads of the Journey's Desktop Conversations. It keeps the conversation on screen only if it is the selected one; while the Journey's root thread is not known yet, the Journey's own conversation is told by not being one of the Desktop Conversations. Another conversation of the same Journey now shows `JourneyOpening`, as another Journey does, and the scroller is hidden while it reads.
- **Arriving at a conversation follows its end.** `conversationArrivalKey` names each conversation as a place of its own (the Journey's own, each Desktop Conversation, each Mirror history), and an effect on that key dispatches the event, renamed from `journey_changed` to `conversation_arrived`, since it now means arriving at a conversation. The effect on `selectedJourney` no longer touches the following.
- `JourneyOpening` keeps its words ("Opening ‹Journey› · Reading the conversation…"), which also describe a conversation of the Journey already open, and its short delay, so a quick switch does not flash.

**Measured again in WebKit** with the change's mechanism (the arrival re-arms the following, the loading state hides the scroller): the six cases of the table open at the end.

Gates: frontend suite 490 files, 4,233 tests passing (11 skipped); `npx tsc --noEmit` and `npm run build` clean.

## Validated (2026-12-20)

The Navigator ran the correction in the dev app on macOS and reported that it worked. **Not recorded:** which of the six steps he ran, and whether the stretch of ordinary use in production has shown the defect again. The fix reaches people with the next release.

## Validation script (for the Navigator, in the dev app on macOS)

1. In a Journey with several conversations, open a long one, scroll up to read the middle, then open another conversation of the same Journey: the loading surface shows (or the switch is too quick to see it), and the conversation opens at its end.
2. The same, leaving the first conversation at its end.
3. From a Desktop Conversation back to the Journey's own conversation, and the other way: loading shown, opens at the end.
4. Switch between two conversations of the same Journey several times in a row, fast: never the empty-conversation surface for a conversation that has messages, never opening at the start or in the middle.
5. Another Journey and back: as before.
6. A turn running in one conversation while you open another and come back: the running turn is shown and followed as before.

## Not Done

- **The point where a person left a conversation is not kept.** Arriving opens at the end, for a conversation as for a Journey. Returning to the passage someone was reading is CR372, which would now apply to conversations as well as Journeys.
- Not reproduced in the app before the fix; the evidence is the code, the WebKit measurement of the scroll, and the Navigator's account.

## Falsifier

If, with this change, a conversation of the same Journey still opens away from its end, the inherited following was not the whole cause, and the next place to look is the CR376 trace (`localStorage.setItem("mirror-desktop:conversation-scroll-trace", "1")` in the dev app's Web Inspector). If the conversations without a loading state were not always of the Journey already open, the preserve rule was not the cause of that symptom.

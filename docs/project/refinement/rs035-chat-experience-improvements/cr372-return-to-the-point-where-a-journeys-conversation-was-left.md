[< RS035](index.md)

# CR372: Return to the Point Where a Journey's Conversation Was Left

**Status:** captured 2026-12-16; read against the code, nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Requested:** on 2026-12-16, in this Journey, while reading pull request #47 (a conversation that opens at its end): "O usuário está lendo algo em uma journey, vai para outra e volta, e aí perde o ponto onde estava porque o app tá forçando a ir pro final."

## Friction

**Read from the code (2026-12-16), not observed in the dev app.**

- Going back to a Journey sets the conversation's following of its end to true (`nextConversationAutoFollow` on `journey_changed`, `App.tsx`), and the first arrival of its messages scrolls to the end (`chatEnd.scrollIntoView`). Nothing records where the person was reading when they left.
- The app already remembers, per Journey, what is open beside the conversation (folders, file shown, preview, tab: CR320). It does not remember the conversation's own place. The reader's anchor of CR125 (`conversationScrollAnchor.ts`) holds a message and an offset, but only inside one Journey's view and only while it stays mounted.
- Pull request #47 (integrated 2026-12-16) makes the arrival jump to the end at once and keeps the end in view while the view follows it. That fixes a conversation that stopped short of its end; it also makes the jump to the end certain on every return.

**What a person loses.** Someone reading a passage above the end of a long conversation leaves for another Journey to look something up and comes back to find themselves at the end, having to find the passage again. A person who left at the end, or while an answer streamed, wants the end, and is served as they are today.

## What would be planned

1. **Decide the rule with the Navigator before building.** Proposed, as a starting point:
   - left at the end, or following a turn: return to the end;
   - left reading above the end: return to the same message and offset;
   - something new arrived while away: return to the point with the control that already exists to go to the end (CR084), saying there is more below, not pulling the view down.
   The choice for what arrived while away is the Navigator's.
2. **Measure what exists:** whether CR125's anchor can be kept per Journey beside CR320's memory (where it is stored, whether a restart keeps it, and what happens when the anchored message is gone).
3. **Tests first** on the choice between the end and the anchor at arrival, with the end pin of #47 held off for a reader who is not following the end.
4. **Validate in the dev app:** read in the middle of a long conversation, switch to another Journey and back, in each of the three cases above.

## Not Done

Nothing built. Out of scope here: the arrival at the end and the end pin of #47, and the recenter control of CR084.

## Falsifier

If the Navigator, using the app after #47, finds that returning to the end is what they want in every case, the rule is the one in the code today and this CR is parked.

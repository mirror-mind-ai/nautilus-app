[< RS016](index.md)

# CR341: Keep the End and the Motion of a Turn on the Conversation's Line in Activity

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `795cffcf` (code `eed41463`), together with its associated CR; no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, as the first of two requests (the animation, below, was added to this CR on the same day): "In the Activity tab, when I am in the scope of a conversation, seeing the turn-ended icon at the Journey level confuses me and makes me click the parent Journey when what really finished was a conversation. Keep the end signal only on the conversation."

## Friction

**Read from the code, not yet observed running. I have not seen the screen the Navigator describes.**

- The Activity view (`src/app/JourneyActivityList.tsx`) draws a row for each Journey and, under it, a line for each conversation CR301 chooses. Both draw the same status glyph (`JourneyAgentStatusIndicator`) from the same states.
- When a turn ends inside a conversation that is not the Journey's own, the Journey's row carries the state too: `JourneyActivityInput.inside` says the state belongs to a conversation, and `activityLine` already leaves the words to the conversation's line (CR301: "so it is neither read as the Journey's own nor said twice"). **The glyph was not given the same treatment.** In `src/app/App.tsx`, `renderStatus` passes `locus="inside"` to the indicator, and `locusApplies` in `src/app/JourneyAgentStatusIndicator.tsx` honours it only for `working` and `finishing`. For `finished`, `failed` and `interrupted` the Journey's row draws the ordinary end glyph, as if the Journey's own conversation had ended. That matches the Navigator's report: two end marks, one for the Journey and one for the conversation, with the Journey's the easier to hit.
- The row is also placed by that state: `activityGroupOf` puts a Journey whose status is `finished` and unseen in "Need you", whether or not the state is the conversation's.

- **The animation has the same inversion (added 2026-12-06).** The Navigator asked: "include in it a change to the Activity tab's animation when the turn is in a conversation: the conversation should have the central animation, and the Journey the subtle one." Read from the code:
  - A row whose group is Working draws `journey-activity-progress` (`src/app/JourneyActivityList.tsx`): a bar that slides every 1.6 s (`src/styles/presentation.css`, `@keyframes journey-activity-slide`). It is drawn for the Journey's row **whether the work is the Journey's own or a conversation's**, because it depends only on the group; the conversation's line has no bar.
  - Both the row and the line draw the same working glyph, `JourneyAgentStatusIndicator`, whose Working look is a glow that fades and a pulsing dot (`src/styles/app.css`, `.journey-agent-status.working`). The row passes `locus="inside"` when the work is in a conversation and the indicator adds the class `locus-inside`, **but I found no style for that class** in the stylesheets, so it changes nothing that is seen.
  - So when a conversation is working, the strongest motion in the view is on the Journey's row, and the conversation that is doing the work has the glyph alone. That is the reverse of what the Navigator wants.

## What was planned

1. **When the state of a Journey's row belongs to a conversation inside it (`inside`) and it is an end state (`finished`, `failed`, `interrupted`), the row draws no end glyph.** The conversation's line under it keeps its glyph and its words, which is where the end is signalled.
2. **The row keeps its place in its group.** It stays in "Need you" while a conversation of its own needs the person, so the row and the line under it still travel together; only the duplicated mark goes. Whether the row should instead leave that group is not decided here (see below).
3. **What the words and the group say about working and finishing is not changed;** only the motion moves, as item 5 says. The request in the first paragraph is about the end of a turn; the second, added later, is about the motion.
4. **A Journey whose own conversation ended keeps its glyph.** Nothing changes for a state that belongs to the Journey itself (`inside` unset).
5. **The motion goes where the work is.** When the work is in a conversation (`inside`): the sliding bar is drawn on the conversation's line and not on the Journey's row, and the conversation's glyph keeps the full Working look. The Journey's row keeps a subtle sign that something is going on inside it: its glyph in a quieter form (no glow, the dot without the pulse), so the Journey does not look idle while its conversation works. When the work is the Journey's own, nothing changes.
6. **Reduced motion keeps working as it does,** the bar still turning static when the person asks for less motion.
7. The other sidebar view and the header's status indicator are not part of the request and are not changed.

## Open questions, for the Navigator to settle when seeing it

- **"In the scope of a conversation" is read as "the state belongs to a conversation inside the Journey" (`inside`), not as "the person has a conversation open".** If the Navigator meant only the case in which a conversation is the one currently open, the rule is narrower: say so before the build.
- **The group.** With the mark gone, a row can sit in "Need you" with nothing of its own to show. I would keep it there, because the conversation under it needs the person; leaving the group would hide the conversation's line from "Need you".
- **A Journey whose own conversation and another conversation both ended** keeps the Journey's glyph, because its own state is not `inside`.
- **How subtle is subtle.** I plan the quieter glyph described above. Whether the row should carry no motion at all, or the bar a few times thinner, is a visual call best made with the screen in front of the Navigator, in the dev app.
- **A Journey whose own conversation and a second conversation work at once:** the row keeps its own bar, since its own work is its own, and the second conversation gets a bar of its own on its line.

## Built (first version)

The Activity row's state glyph takes a `quietEnd` flag (`JourneyAgentStatusIndicator`): for an end state that is `inside` a conversation it draws the quiet ring and keeps the words ("finished in a conversation"). The Journey row's sliding bar is drawn only when the work is its own; the conversation's line has a bar of its own (`journey-activity-conversation-progress`), and the row's working glyph loses its glow and pulse while a conversation carries the motion. Reduced motion covers both bars. Tests, written first and seen failing, in `src/tests/cr341ActivityMotion.test.tsx`. Only the Activity row is touched, as the plan says; the open questions on how subtle the row should be remain for the screen.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app, including the animations: I have read their styles, not watched them.

## Falsifier

Send a turn in a conversation of a Journey that is not the Journey's own, and let it end: in the Activity view the conversation's line shows the end glyph and says it finished, and the Journey's row above it shows none. Let a turn end in the Journey's own conversation: its row shows the end glyph, as before. Let a turn fail or be interrupted inside a conversation: the conversation's line shows it and the row does not. While a conversation is working, the Journey's row still shows its working mark. While a conversation is working, its line carries the sliding bar and the full working glyph, and the Journey's row carries neither the bar nor the glow. While the Journey's own conversation works, its row carries the bar as before. If the row still shows an end glyph for a conversation's turn, or loses the one for its own, or still carries the bar for a conversation's work, this CR reopens.

## Validation

The Navigator tried it in the dev app and reported, on 2026-12-07: "I validate CR341 and CR342: close them". No adjustment was asked for, and what he saw step by step was not reported, so none is claimed. The suite on the merged result: 455 files, 3875 tests passed, 10 skipped.

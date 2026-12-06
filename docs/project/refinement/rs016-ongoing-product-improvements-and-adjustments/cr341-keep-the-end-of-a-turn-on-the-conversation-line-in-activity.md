[< RS016](index.md)

# CR341: Keep the End of a Turn on the Conversation's Line in Activity

**Status:** planned 2026-12-06; read against the code, nothing built and nothing run
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, as the first of two requests: "In the Activity tab, when I am in the scope of a conversation, seeing the turn-ended icon at the Journey level confuses me and makes me click the parent Journey when what really finished was a conversation. Keep the end signal only on the conversation."

## Friction

**Read from the code, not yet observed running. I have not seen the screen the Navigator describes.**

- The Activity view (`src/app/JourneyActivityList.tsx`) draws a row for each Journey and, under it, a line for each conversation CR301 chooses. Both draw the same status glyph (`JourneyAgentStatusIndicator`) from the same states.
- When a turn ends inside a conversation that is not the Journey's own, the Journey's row carries the state too: `JourneyActivityInput.inside` says the state belongs to a conversation, and `activityLine` already leaves the words to the conversation's line (CR301: "so it is neither read as the Journey's own nor said twice"). **The glyph was not given the same treatment.** In `src/app/App.tsx`, `renderStatus` passes `locus="inside"` to the indicator, and `locusApplies` in `src/app/JourneyAgentStatusIndicator.tsx` honours it only for `working` and `finishing`. For `finished`, `failed` and `interrupted` the Journey's row draws the ordinary end glyph, as if the Journey's own conversation had ended. That matches the Navigator's report: two end marks, one for the Journey and one for the conversation, with the Journey's the easier to hit.
- The row is also placed by that state: `activityGroupOf` puts a Journey whose status is `finished` and unseen in "Need you", whether or not the state is the conversation's.

## What was planned

1. **When the state of a Journey's row belongs to a conversation inside it (`inside`) and it is an end state (`finished`, `failed`, `interrupted`), the row draws no end glyph.** The conversation's line under it keeps its glyph and its words, which is where the end is signalled.
2. **The row keeps its place in its group.** It stays in "Need you" while a conversation of its own needs the person, so the row and the line under it still travel together; only the duplicated mark goes. Whether the row should instead leave that group is not decided here (see below).
3. **Working and finishing are not changed.** The request is about the end of a turn. The live-work mark of a Journey whose conversation is working keeps the "inside" look it already has.
4. **A Journey whose own conversation ended keeps its glyph.** Nothing changes for a state that belongs to the Journey itself (`inside` unset).
5. The other sidebar view and the header's status indicator are not part of the request and are not changed.

## Open questions, for the Navigator to settle when seeing it

- **"In the scope of a conversation" is read as "the state belongs to a conversation inside the Journey" (`inside`), not as "the person has a conversation open".** If the Navigator meant only the case in which a conversation is the one currently open, the rule is narrower: say so before the build.
- **The group.** With the mark gone, a row can sit in "Need you" with nothing of its own to show. I would keep it there, because the conversation under it needs the person; leaving the group would hide the conversation's line from "Need you".
- **A Journey whose own conversation and another conversation both ended** keeps the Journey's glyph, because its own state is not `inside`.

## Not Done

- Nothing is implemented: no branch, no worktree, no test.
- Not seen in the running app.

## Falsifier

Send a turn in a conversation of a Journey that is not the Journey's own, and let it end: in the Activity view the conversation's line shows the end glyph and says it finished, and the Journey's row above it shows none. Let a turn end in the Journey's own conversation: its row shows the end glyph, as before. Let a turn fail or be interrupted inside a conversation: the conversation's line shows it and the row does not. While a conversation is working, the Journey's row still shows its working mark. If the row still shows an end glyph for a conversation's turn, or loses the one for its own, this CR reopens.

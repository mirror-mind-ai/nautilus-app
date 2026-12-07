[< RS016](index.md)

# CR359: Leave No Empty Code Box Where an Ariad Block Was

**Status:** planned 2026-12-07; read against the code and probed with a throwaway test, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-07, in this Journey, with a screenshot: "Another CR: see in the image how there is a rendering problem with the agent's answers when we are talking in Explorer mode. I think it concerns the 'Story Thickened' surface."

## Friction

**Seen in the screenshot** (the Navigator's, 2026-12-07 14:29): an agent message that opens with an empty dark code box, copy button at its corner, then the prose. Below the message the turn lists "1 surface" and, under System surfaces, "Ariad surface: STORY_THICKENED", folded. So the component exists, and a box that held something is left empty above the text. The prose says "I showed only the 'what changed' excerpt", so the agent put the block in a code fence.

**This is the CR312 defect again, through a shape CR312 does not cover.** CR312 (`done`, in alpha.32) made `stripMirrorSurfaceBlocks` (`src/app/ImportedActivity.tsx`) take a fence out when the block was all it held, for the shape ```` ``` ```` on its own line before and after. I did not see which shape this message had, since I have only the image. A throwaway test, run and then deleted, fed the strip these shapes around a `STORY_THICKENED` block:

| Shape around the block | Result |
|---|---|
| plain fence on its own lines, with or without blank lines, or indented by spaces | clean (CR312) |
| a fence of four or more backticks | **empty box left** |
| a `~~~` fence | **empty box left** |
| the closing fence glued to the end marker, or the opening glued to the start marker | **empty box left** |
| Windows line endings (`\r\n`) | **empty box left** |
| a fence inside a blockquote | **empty box left** |

So at least five shapes leave the box. Which one the agent used in Explorer mode is **not established**; the likeliest from the table is a longer or glued fence, but that is a guess. The record of the turn (the message as stored) would settle it, and the Navigator can point me to the Conversation.

**Not established:** that Explorer mode matters. The code does not look at the mode. It is likely that Explorer mode is where the agent writes this surface and writes it fenced, which is why it was noticed there. The surface name is not the cause: the strip treats every block alike.

## What was planned

1. **One rule for the fence,** replacing the two regexes: from the block, look outward on the same lines; if the line before the block opens a fence (three or more backticks or tildes, any info string, any indent, a blockquote prefix) or the opener is on the block's own line, and the line after the block closes a fence of the same character and at least that length, the fence goes with the block. Line endings are normalized first. A fence that held more than the block, or was empty before, stays, as in CR312.
2. **The test table above becomes the test:** each shape written first and seen failing, plus CR312's own tests kept as they are.
3. **A fence the strip cannot pair** (an opener with no closer) is left as it is and not guessed at, as the unclosed block is in CR312.

## Not Done

- Nothing is built: no branch, no worktree, no test in the suite.
- I did not see the stored message, so the shape of this case is unknown; the fix covers the five I measured and the Navigator's turn is the proof.
- Why the agent fences its blocks is its behaviour, from the context it receives; the app is made tolerant, as in CR312.

## Falsifier

Start an Explorer conversation and have the agent return a STORY_THICKENED block in a fence (the case the Navigator saw): the turn shows the component and no code box. If a box remains in that turn, this CR reopens, and the stored message becomes the evidence.

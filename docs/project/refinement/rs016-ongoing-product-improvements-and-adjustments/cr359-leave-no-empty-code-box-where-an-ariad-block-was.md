[< RS016](index.md)

# CR359: Leave No Empty Code Box Where an Ariad Block Was

**Status:** done 2026-12-07, merged into `main` with `--no-ff` as `65309adc` (code `59905824`); no push, release or publication
**Driver:** Navigator
**Requested:** on 2026-12-07, in this Journey, with a screenshot: "Another CR: see in the image how there is a rendering problem with the agent's answers when we are talking in Explorer mode. I think it concerns the 'Story Thickened' surface."

## Friction

**Seen in the screenshot** (the Navigator's, 2026-12-07 14:29): an agent message that opens with an empty dark code box, copy button at its corner, then the prose. Below the message the turn lists "1 surface" and, under System surfaces, "Ariad surface: STORY_THICKENED", folded. So the component exists, and a box that held something is left empty above the text. The prose says "I showed only the 'what changed' excerpt", so the agent put the block in a code fence.

**Found in the stored message (read-only, in a copy of the database, 2026-12-07).** The turn is in the Journey's Explorer conversation, the assistant message of 11:16 that day. Its structure, not its prose:

- It begins with a plain three-backtick fence, and inside it a **box-drawn card** (`╭─…╮`, a line `△  STORY THICKENED`, a "what changed" section, `╰─…╯`), then the closing fence on the next line, then the prose.
- It holds **no `<<<ARIAD:…>>>` markers at all.** The agent reproduced the card as art, the other form of a surface the app also recognizes (`collectBoxedExplorerSurfaces` in `src/app/ImportedActivity.tsx`, which finds a box by its `△ TITLE` line).
- Fed to `stripMirrorSurfaceBlocks`, a probe test (throwaway, deleted) with that exact structure returns an empty fence left behind, in the message's first position and in the middle of one.

**Cause, read from the code and confirmed by the probe.** CR312 widens the strip to the surrounding fence only when what follows the removed range starts with a newline then the closing fence (`FENCE_CLOSING_AFTER`, `^\s*\n…`). The range of a `<<<…>>>` block ends at its end marker, so the newline is still there. The range of a **boxed** surface is set to `lines[endIndex].end`, which **includes the line's own newline**: after it is removed the text starts directly with the closing fence, `\s*\n` finds no newline to match, the widening is refused, and the fence stays empty. CR312's tests used `<<<` blocks only, so the boxed path was never covered.

**Other shapes that leave the box,** measured with the same kind of probe on a `<<<` block: a fence of four or more backticks, a `~~~` fence, a fence glued to the block's markers, Windows line endings, a fence inside a blockquote. They are not what the Navigator saw, and are listed as the second part of this CR.

**Not established:** that Explorer mode matters. The code does not look at the mode; it is probably where the agent draws this surface as a card and fences it.

## What was planned

1. **The case the Navigator saw first:** a boxed surface inside a fence takes the fence with it. The widening accepts a closing fence at the very start of what follows when the removed range ended with its own newline. Test first, written from the stored structure (a fenced box, no `<<<` markers, with prose before and after) and seen failing.
2. **Then the five shapes** of the table above, each written first and seen failing, and handled by one rule for the fence in place of the two regexes: three or more backticks or tildes, any info string, any indent, a blockquote prefix, a closer of the same character and at least the length; line endings normalized first.
3. CR312's own tests stay as they are. A fence that held more than the surface, or was empty before, stays. A fence with no pair is left, not guessed at.

## What was built

`widenToEmptiedFence` (`src/app/ImportedActivity.tsx`) is one rule now, in place of the two patterns: the opener is a fence of three or more backticks or tildes, with an info string, an indent or a blockquote prefix, on the line before the surface or glued to its start; the closer is a fence of the same character and at least as long, on the line after it or glued to its end, with or without the newline the range already took. Only 300 characters around the range are looked at. CR315 uses the same function for the mode banner and is covered by its own tests, which pass.

Tests, written first and seen failing (5 of 8), in `src/tests/cr359FencedSurface.test.ts`: the boxed card in a fence first in the message, in the middle and with an info string; the card still found as a surface; four backticks and tildes, around a card and a block; a fence glued to the markers; Windows line endings; a blockquote; a fence that held more, an empty one and an unpaired one left alone. CR312 and CR315 tests unchanged and green. Full suite on the branch, clean environment: 447 files, 3837 tests passed, 10 skipped; `npm run build` ok.

## Not Done

- Not seen in the app. The proof is the Navigator's turn of 2026-12-07 at 11:16.
- The stored message was read from a copy of the production database and the copy was deleted; nothing in the Mirror home was changed.
- Why the agent fences its blocks is its behaviour, not the app's.

## Validation

The Navigator tested it in the dev app and reported, on 2026-12-07: "tested in dev and it worked", and asked to close it. The steps he took one by one were not reported, so none is claimed. The suite on the merged result: 449 files, 3839 tests passed, 10 skipped.

## Falsifier

Open the Journey's Explorer conversation and the turn of 2026-12-07 at 11:16: it shows the Story Thickened component under it and no code box above the text. In a new turn where the agent draws a card in a fence, the same. If a box remains, this CR reopens.

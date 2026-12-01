[< RS016](index.md)

# CR312: Take the Code Fence Out With the Ariad Block It Held

**Status:** done 2026-11-30, closed by the Navigator after seeing the screen (`a8c68d99`, in alpha.32); the raw block he saw in the turn that had just ended is another path, CR314; earlier: built on branch `cr312-cr313-ariad-fence-and-double-enter` (`7b12d186`), cut from `origin/main` (`985de12c`); published in alpha.32 on macOS and Windows (2026-11-30, as `a8c68d99`), awaiting the Navigator's validation in use
**Driver:** Navigator
**Requested:** on 2026-11-30, as a defect: "the agent in the main session of the Nautilus App Journey writes the Ariad blocks with `<<<`, and I think that is why the block is not rendered as a proper component."

## What was checked

- The scan wants exactly `<<<ARIAD:ID>>> ... <<<END:ID>>>`, and that is the form the agent writes. The `<<<` is the protocol, not the defect.
- In the Journey's main Pi session, every assistant message with a block since 2026-11-29 has it inside a code fence, introduced by "Blocos do Ariad, como saíram:". Until October the blocks came bare.
- **The scan finds a block inside a fence** and the component is built from it. What went wrong is the strip: it took the block out and left the fence, so the chat showed an empty code box where the component belongs (`"Texto.\n\n```\n\n```\n\nFim."`).
- Two messages (13:01 and 13:09 on 2026-11-30) have an opening without its closing line: the agent says the last block "saiu cortado por um limite de linhas", the output of the command it ran having been cut. An unclosed block cannot be a component and shows as raw text, `<<<` included. That is not changed here: the app cannot know what was cut.

**Not established:** I did not see the Navigator's screen. The empty code box and the raw unclosed block are what the code and the session show; whether they are what he saw is for him to confirm.

## What Changed

`stripMirrorSurfaceBlocks` (`src/app/ImportedActivity.tsx`) grows the range it removes to the surrounding fence when the block was all the fence held. A fence with anything else in it, or one that was empty before, stays, and a message with no block is untouched.

Tests, written first and seen failing, in `src/tests/cr312FencedAriadBlock.test.ts`: one fence with and without an info string, several fenced blocks (all still found as surfaces), a fence that holds more than the block, a fence that was empty before, and the turn comment of a presentation without the code box.

## Not Done

- Why the agent began to fence its blocks is the agent's behaviour, from the Mirror context it receives, and not the app's. This CR makes the app tolerant of it, and does not ask the agent to stop.
- The unclosed block.

## Falsifier

A message with its Ariad blocks inside a code fence shows the component and no code box. If a box remains, this CR reopens.

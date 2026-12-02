[< RS016](index.md)

# CR315: Take a Mode Banner Out With the Code Fence It Came In

**Status:** done 2026-12-02, validated in production on the Navigator's word and released in 0.4.0-alpha.34; built on branch `cr315-mode-banner-in-a-fence` (worktree `~/.cache/nautilus-release-alpha32`, `c053e365`), cut from the CR314 branch, merged into `main` on 2026-12-01 (`46c2d0fc`)
**Driver:** Navigator
**Requested:** on 2026-12-01, with a screenshot: "See how it rendered after I activated Explorer Mode. It became hard to read."

## Friction

After the Navigator activated Explorer Mode in a Journey's conversation, the answer showed its first paragraphs as prose and then one large code box holding the rest of the message: monospaced, cut at the right edge, with `**` showing instead of bold, and a blank stretch at its top.

## Cause

Read from the raw message in the Mirror memory (a read-only copy of the database) and reproduced with a test; the screen was seen only in the screenshot.

The agent returned the mode banner inside a code fence and went on writing ordinary prose after it. `stripMirrorModeBlocks` takes the banner out, but `findMirrorModeBlock` runs the block to the next blank line, and the closing line of the fence sits right under the banner, so it was taken with it. The opening fence stayed without a pair and the markdown drew everything after it as code. It is the same habit CR312 met with Ariad blocks (the agent hands a block back in a fence), on the other kind of block, and here the loss of one fence line did more harm than an empty box.

## What Changed

`findMirrorModeBlock` stops at a line that opens or closes a code fence. `stripMirrorModeBlocks` then takes the fence out with the banner when the banner was all the fence held (the rule of `widenToEmptiedFence`, CR312), and leaves one blank line between the paragraphs on either side. A fence with something else in it, a banner with no fence, and a message with no banner behave as before.

Tests, written first and seen failing (2 of 4), in `src/tests/cr315ModeBannerInFence.test.ts`, built on the real message of the screenshot: the prose after the banner stays prose with no fence left, a fence that held more stays, a bare banner and a message with code but no banner are untouched, and the turn comment has no unpaired fence. `npm test`: 410 files, 3,448 passed, 5 skipped, after `cr173AnthropicInstall` timed out once under load and passed alone (9 of 9); `tsc --noEmit` clean. No Rust changed.

## Not Done

- Not seen in the running app. The Navigator's falsifier below is the proof.
- Why the agent now fences what it hands back (the Ariad blocks, and now the banner) is its behaviour from the Mirror context, not the app's. The app is made tolerant of it, as in CR312.
- Fences that the agent leaves unclosed on its own, with no banner involved, are not repaired.

## Falsifier

Activate Explorer Mode in a conversation whose answer returns the banner in a fence: the banner is gone, the prose after it reads as prose (bold shows as bold, lines wrap) and no code box is left. If any code box remains where the prose is, this CR reopens.

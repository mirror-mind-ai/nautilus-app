[< RS016](index.md)

# CR314: Take Ariad Blocks Out of the Live Comments of a Run

**Status:** done 2026-12-02, validated in production on the Navigator's word and released in 0.4.0-alpha.34; built on branch `cr314-live-comment-ariad-blocks` (worktree `~/.cache/nautilus-release-alpha32`, `bcbc0013`), cut from the alpha.32 release branch, merged into `main` on 2026-12-01 (`46c2d0fc`)
**Driver:** Navigator
**Requested:** on 2026-11-30, with a screenshot of the Nautilus App conversation: "When it is the turn that has just ended, the Ariad blocks all appear open. When the next turn is sent, the blocks of the previous ones close. Is it supposed to be like this?"

## Friction

In the turn that has just ended, the Ariad block shows raw (`<<<ARIAD:DELIVERY_STORY_SCOPE_CONFIRMATION>>>` and the box text) inside a code box under "Blocos do Ariad, como saíram:". When the Navigator sends the next turn, the same block of the earlier turn becomes the component. It is not meant to be like this.

## Cause

Seen in the code and reproduced with a test, not seen in the running app.

A settled message goes through `stripMirrorSurfaceBlocks`, so its blocks leave the text and are shown as components (and, since CR312, their fence with them). The comments of the run that is still attached to the turn come another way: `projectAgentComments` (`src/app/conversationTurnPresentation.ts`) takes them from `projection.agentComments`, straight from the stream, and removed only the speaker's signature (CR188). The turn that has just ended still carries its projection, so its closing comment is the stream text, block and fence included. The next turn drops the projection and the turn is drawn from the settled message, which is why the block "closes" then.

This is older than the fence: a bare block was in the same live comment. CR312 fixed the settled path, which is why the Navigator now sees the two paths differ.

## What Changed

`projectAgentComments` strips the surface and mode blocks from each live comment, as the restored answer does. `extractLiveCommentSurfaces` takes the blocks out of those comments as surfaces, so the component shows while the run is live even when the settled message is not there yet; the existing deduplication keeps it once when the message has it too.

Tests, written first and seen failing (3 of 5), in `src/tests/cr314LiveCommentAriadBlocks.test.ts`: the closing comment of a completed run, the component before the settled message exists, no duplicate when the message has it, the trail while the run is going, and a comment without a block left as it was. `npm test`: 409 files, 3,444 passed (5 skipped); `tsc --noEmit` clean. No Rust changed.

## Not Done

- Not seen in the running app. The Navigator's falsifier below is the proof.
- An Ariad block cut short, with no closing line, is still raw text on both paths.
- Whether a block should show as a component while the run is still going, or only when it closes, was not asked; it shows as soon as its closing line arrives.

## Falsifier

At the end of a turn whose answer carries Ariad blocks, the blocks show as components at once, with no raw `<<<ARIAD` text and no code box, and they look the same after the next turn is sent. If the raw block still shows in the turn that has just ended, this CR reopens.

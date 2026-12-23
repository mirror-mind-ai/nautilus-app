[< Parent](../index.md)

# CV-015.DS-005.TS-2 - The Dev Pin Follows the Core's C10 Branch

**Status:** ✅ Done: validated on 2026-12-23 and merged as `2abe8895`. Built: on 2026-12-22: the dev pin on `34716907`, with the real-host test; the app commit is on `cv-015-ds-005-specific-conversations`
**Type:** Technical Story

---

## Technical Story

In order to build the app's stories on the Core they need,
As the Driver,
I want the worktree to embed TS-1's branch commit through the dev pin,
So that every suite and the real-host tests run on the Core that deletes and inspects a held conversation.

## Outcome

The worktree's `mirror-host/pin.json` records TS-1's branch and commit through `scripts/mirror_host_pin.mjs`, the dev pin
shape DS-001 made; the runtime is materialized again; the release path still refuses a dev pin. Every suite passes on it
unchanged, and the real-host tests gain two: a persona's Conversation deleted by persona, and inspected with its holder.

## Acceptance Behavior

```text
Given the dev pin on TS-1's commit
When the suites and the real-host tests run in a clean environment
Then they pass, and the release path refuses the pin

Given a rehearsal Conversation held to a persona on the real host
When the app's bridge deletes it by persona and inspects another
Then the deletion answers with a backup, and the inspection names the holder
```

## Scope

- The pin, the materialized runtime and the two real-host tests.
- No app behavior changes here.

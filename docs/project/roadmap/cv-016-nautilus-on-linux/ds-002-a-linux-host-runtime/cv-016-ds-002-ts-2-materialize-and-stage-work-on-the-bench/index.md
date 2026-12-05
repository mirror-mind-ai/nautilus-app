[< Parent](../index.md)

# CV-016.DS-002.TS-2 - Materialize and Stage Work on the Bench

**Status:** 🔵 In progress
**Type:** Technical Story

---

## Technical Story

In order that the dev app can find its host on Linux,
As the engineering team,
I want `materialize`, `check` and `stage` to lay out and verify a Linux runtime,
So that the first-run screen has a host to start.

## Outcome

`node scripts/mirror_host_pin.mjs materialize` on the bench downloads the pinned Node, checks its hash, lays out `.mirror-host/runtime/linux-x64` and reports Node 24.22.2; `check` and `stage` accept the result.

## Acceptance Behavior

```text
Given TS-1 and the bench with its network
When materialize, check and stage run from a clean environment
Then the runtime holds host.mjs, node/bin/node, the Core and the receipt,
  `node/bin/node --version` prints v24.22.2,
  and a second materialize refuses to overwrite without the replace flag
```

## Tests First

- `materializeHost` for linux-x64 with an injected archive (no network) lays out the runtime and the receipt.
- A Linux archive whose hash does not match the pin is refused and leaves nothing behind.
- `stageBundle` for linux-x64 copies the entries `bundleEntries` names, with `node/bin/node` as on the other POSIX platforms.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- It works the first time on the bench: the code is already POSIX-generic (`node/bin/node`, `/usr/bin/tar`, `chmod`).
- The one place it may stumble is the extraction of the real archive with the GNU `tar` of Mint, which the tests on the Mac (bsdtar) do not exercise. If it does, that is the finding.

## Out Of Scope

- Packaging the staged runtime into an installable file (DS-004).

## Validation

The Navigator runs the three commands on the bench and pastes the output; the agent records the versions and the hashes.

## Record

2026-12-05, by [CR329](../../../../refinement/rs029-nautilus-on-linux/cr329-materialize-and-stage-a-linux-runtime.md), commit `5fac7abb` on `cv-016-nautilus-on-linux`.

- Test first: a linux-x64 case for `materializeHost`, `checkRuntime` and `stageBundle` (the receipt, `node/bin/node` executable, a clean check, the stage holding `node/bin/node` only, and a mismatching archive leaving nothing). It **passed at once**: 18 passed in `cv010HostPin`, on the Mac, in a clean environment. **P3's Mac half is confirmed:** the code is already POSIX-generic, and no script changed.
- Still to run: the three commands on the bench, with the real archive and GNU `tar`.

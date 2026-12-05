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

### On the bench, 2026-12-05

The Navigator applied the two patches in the VM clone (`git am --3way`; on the VM the commits are `5491bce5` and `ff645ed1`, new hashes because `am` rewrites them) and ran, from a clean environment:

| Command | Result |
|---------|--------|
| `node scripts/mirror_host_pin.mjs materialize` | exit 0; runtime laid out at `.mirror-host/runtime/linux-x64`; Node v24.22.2; Core mirror-mind@0.44.2 from 4ceb76d9 |
| `node scripts/mirror_host_pin.mjs check` | `Mirror host runtime linux-x64: READY`, exit 0 |
| `.mirror-host/runtime/linux-x64/node/bin/node --version` | `v24.22.2` |

**P3 is confirmed on the bench:** the real archive downloaded, matched its pinned hash and was extracted by Mint's GNU `tar` the first time. The `.mirror-host/runtime/linux-x64` path is the one the Rust shell will look for once TS-4 names the platform.

Not run yet: `stage`, and a second `materialize` that must refuse to overwrite. Side notes: the VM clone shows `package-lock.json` modified by its own `npm install`, which is not part of these changes; and the usage line of `mirror_host_pin.mjs` still lists only the two macOS platforms.

The Navigator then ran `stage` and a second `materialize`:

| Command | Result |
|---------|--------|
| `node scripts/mirror_host_pin.mjs stage` | exit 0; `.mirror-host/bundle/linux-x64` holds `anthropic`, `bin`, `host.mjs`, `mirror-context.mjs`, `node`, `node_modules`, `pi`, `pi-auth.mjs`, `pi-install.mjs` and `pin-receipt.json`, the same list the Mac test expects; `node/bin` holds `node` only |
| a second `materialize`, without `--replace` | exit 1, `Error: .../.mirror-host/runtime/linux-x64 already exists`, as the acceptance asks |

All of the story's acceptance behavior has now been seen on the bench.

Nothing is left to run; the story waits for the Navigator's validation of CR329.

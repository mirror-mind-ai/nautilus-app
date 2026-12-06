[< RS029](index.md)

# CR329: Materialize and Stage a Linux Runtime

**Status:** done 2026-12-05, validated by the Navigator after the bench ran `materialize`, `check`, `stage` and the overwrite refusal. The code is on the branch `cv-016-nautilus-on-linux` and was merged into `main` by `87ac008b` on 2026-12-06
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.TS-2.

## Friction

The story and its reasons are in [CV-016.DS-002.TS-2](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-ts-2-materialize-and-stage-work-on-the-bench/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch, commit `5fac7abb`: a test written first, "lays out, checks and stages a Linux runtime, and refuses a Linux archive that is not the pinned one" (`src/tests/cv010HostPin.test.mjs`). It **passed at once** (18 passed in `cv010HostPin`, in a clean environment): `materializeHost`, `checkRuntime` and `stageBundle` were already POSIX-generic, as the plan predicted. No script changed. The test is a guard, not a fix.


## On the bench, 2026-12-05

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

## Not Done

- Not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

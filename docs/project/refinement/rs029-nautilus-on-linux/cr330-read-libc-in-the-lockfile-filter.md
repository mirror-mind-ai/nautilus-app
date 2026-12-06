[< RS029](index.md)

# CR330: Read libc in the Lockfile Filter

**Status:** done 2026-12-05, validated by the Navigator, who ran the three installer and pin suites (43 passed). The code is on the branch `cv-016-nautilus-on-linux` and was merged into `main` by `87ac008b` on 2026-12-06
**Driver:** Navigator
**Requested:** on 2026-12-05, in this Journey, approving the plan of CV-016.DS-002: "Abra a RS029 com uma CR por história (TS-1 a TS-4, US-1, US-2)". This CR carries the story CV-016.DS-002.TS-3.

## Friction

The story and its reasons are in [CV-016.DS-002.TS-3](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/cv-016-ds-002-ts-3-the-lockfile-filter-reads-libc/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-002-a-linux-host-runtime/plan.md). In short: the app has no name for `linux-x64`, so it cannot make a Mirror on Linux.

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch `cv-016-nautilus-on-linux`:

- Tests first, in `src/tests/cr173AnthropicInstall.test.mjs`, red before the code (3 failed): a fixture lockfile with a glibc, a musl and a libc-less package; a package that names only musl and one that names both; and the **real Anthropic lockfile**, which before the change yielded **both** `claude-agent-sdk-linux-x64` and its `-musl` variant for linux x64. That confirms the premise of P4 on the real file.
- Commit `35fa6231`: `readLockfile` in `mirror-host/pi-install.mjs` drops an optional package whose `libc` does not include `glibc`. Green after: 43 passed in the three installer and pin files, and 129 passed (2 skipped) across the 12 files that read the pin or the installer, in a clean environment; `verify` READY.
- A side commit, `05f63e62`: the usage line of `mirror_host_pin.mjs` names all four platforms (the line that listed only the two macOS ones).

## Not Done

- The size of the musl package was measured on the bench in US-2: **272 MB** (the glibc package is 278 MB). On that run both were installed, because the runtime in use had been materialized before this change reached the VM (`check` said so). With the runtime re-materialized, only the glibc package (278 MB) was installed: **the filter is proven on the bench**, and 272 MB are saved.
- Not run on Linux, and not needed there: the change is a pure function of the lockfile.
- Not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

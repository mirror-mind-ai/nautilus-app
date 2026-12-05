[< Parent](../index.md)

# CV-016.DS-002.TS-3 - The Lockfile Filter Reads libc

**Status:** ✅ Done
**Type:** Technical Story

---

## Technical Story

In order that a Linux install fetches only the packages that can run,
As the engineering team,
I want `readLockfile` to keep a package that names a libc only when that libc is glibc,
So that the musl variant of the Claude Code binary is never downloaded beside the glibc one.

## Outcome

`readLockfile` in `mirror-host/pi-install.mjs` drops an optional package whose `libc` does not include `glibc`; packages with no `libc`, on any platform, are kept as before.

## Acceptance Behavior

```text
Given the Anthropic provider's lockfile and platform linux, arch x64
When the lockfile is read
Then `claude-agent-sdk-linux-x64` is kept,
  `claude-agent-sdk-linux-x64-musl` is dropped,
  and the result for darwin and win32 is unchanged
```

## Tests First

- A small lockfile with a glibc and a musl variant for linux x64: only the glibc one is kept.
- A package with no `libc` field is kept, so the macOS and Windows results do not move.
- On the real Anthropic lockfile, linux x64 yields the glibc package and no `-musl` one; the count the pin states (114) is about the lockfile, not the install, and does not change.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Without the filter nothing breaks: the installer names the glibc package directly (`pi-install.mjs:465`), so the musl one would be downloaded and never used. The cost is bytes, not behaviour; the size of the musl package is measured on the bench when the install first runs (US-2).
- The pinned Node is the glibc build, so a musl package can never be the right one on this runtime.

## Out Of Scope

- Detecting the libc of the machine at run time: the runtime is glibc by construction, and a musl system is outside the supported floor.

## Validation

The suites of the installer pass on the Mac, and the real lockfile reads as above.

## Record

2026-12-05, by [CR330](../../../../refinement/rs029-nautilus-on-linux/cr330-read-libc-in-the-lockfile-filter.md), commit `35fa6231` on `cv-016-nautilus-on-linux`.

- Test first, red: 3 failed, among them the real Anthropic lockfile, which gave **both** Linux x64 packages, the glibc one and the `-musl` one. **P4's premise is confirmed on the real file.**
- Green after the change (43 passed in the installer and pin files; 129 passed, 2 skipped, across the 12 files that read the pin or the installer). The macOS and Windows results did not move.
- Validated by the Navigator on 2026-12-05 (43 passed in the three suites).
- The size of the musl package is still to be measured, on the bench, when the install first runs (US-2).

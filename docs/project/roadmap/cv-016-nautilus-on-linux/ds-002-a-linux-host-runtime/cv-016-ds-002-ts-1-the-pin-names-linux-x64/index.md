[< Parent](../index.md)

# CV-016.DS-002.TS-1 - The Pin Names linux-x64

**Status:** ✅ Done
**Type:** Technical Story

---

## Technical Story

In order that the app's host runtime can be pinned for Linux,
As the engineering team,
I want the pin to name `linux-x64`, with the official Node archive and its hash,
So that every later story builds on a pin that validates and not on a special case.

## Outcome

`scripts/mirror_host_pin.mjs` lists `linux-x64` among its platforms, `mirror-host/pin.json` pins `node-v24.22.2-linux-x64.tar.gz` with its sha256, `validatePin` accepts the result, and `bundleConfig("linux-x64")` returns the path of a staged Linux bundle.

## Acceptance Behavior

```text
Given the repository's pin
When the pin is validated
Then it names darwin-arm64, darwin-x64, win-x64 and linux-x64,
  each with an archive named as `nodeArchiveName` spells it and a 64-hex sha256,
  and a pin missing, misnaming or mis-hashing linux-x64 is refused with a message that names it
```

## Tests First

- `validatePin` accepts a pin with a well-formed linux-x64 entry, and refuses one that lacks it, misnames it or has a malformed hash.
- The existing assertion that `bundleConfig("linux-x64")` throws becomes the opposite: it returns `../.mirror-host/bundle/linux-x64/` mapped to `mirror-host/`.
- The Windows Node hash test builds its zip with `tar --format zip`, which GNU tar does not know (DS-001.TS-2). It is made portable or skipped with a stated reason on a machine whose `tar` cannot write a zip.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- `nodeArchiveName` needs no change: its rule (a zip for Windows, a `tar.gz` for the others) already spells the Linux name.
- The validation of the Anthropic provider's lockfile passes for linux-x64 without a change, because the lockfile holds Claude Code 0.3.306 for it.
- Other files that list platforms (a search for `darwin-x64` outside this script) are found in the first step; none is expected to need a change before DS-004.

## Out Of Scope

- The bundle layout inside an AppImage or a `.deb` (DS-004).
- The Node archive for ARM64 or musl.

## Validation

The suites of the pin pass on the Mac in a clean environment, and `node scripts/mirror_host_pin.mjs verify` accepts the pin.

## Record

2026-12-05, by [CR328](../../../../refinement/rs029-nautilus-on-linux/cr328-the-pin-names-linux-x64.md), commit `8754173c` on `cv-016-nautilus-on-linux`.

- Tests first, red: three of the 17 failed for the right reasons (the platform list, the new linux-x64 pin test, the flipped `bundleConfig`). Green after the change: 17 passed; the 12 files that read the pin, 125 passed and 2 skipped; `verify` READY. All in a clean environment on the Mac.
- **P1 confirmed:** `nodeArchiveName` needed no change; the name comes from the rule.
- **P2 confirmed:** the Anthropic lockfile validated for linux-x64 as it is, in `validatePin`.
- The search for other files that list platforms found only `scripts/mirror_host_pin.mjs` among the scripts and the app's TypeScript; the Rust shell's own list is TS-4's.
- The hash `361718c4...482a9` matches the bytes of the archive downloaded from nodejs.org (58,299,872 bytes), and the list there. Its PGP signature was **not** verified: this Mac has no `gpg`.
- The Windows zip test now skips where the system `tar` is not bsdtar, which is the `tar --format zip` finding of DS-001.TS-2.

Validated by the Navigator on 2026-12-05 (`verify` READY, 17 passed). The real archive is first extracted on the bench in TS-2.

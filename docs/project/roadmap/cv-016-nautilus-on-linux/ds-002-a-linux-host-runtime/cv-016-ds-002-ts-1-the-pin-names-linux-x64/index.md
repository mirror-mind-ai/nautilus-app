[< Parent](../index.md)

# CV-016.DS-002.TS-1 - The Pin Names linux-x64

**Status:** 🟡 Candidate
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

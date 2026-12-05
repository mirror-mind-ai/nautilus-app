[< Parent](../index.md)

# CV-016.DS-002.TS-4 - The Shell Names the Platform

**Status:** 🟡 Candidate
**Type:** Technical Story

---

## Technical Story

In order that the Rust shell can find the runtime on Linux,
As the engineering team,
I want `runtime_platform` to name `linux-x64`,
So that the shell and the pin agree on one name for the machine.

## Outcome

A pure function maps an operating system and an architecture to the runtime's platform name, `platform::runtime_platform` calls it with the machine's own, and Linux on x86_64 is `linux-x64`.

## Acceptance Behavior

```text
Given the shell on Linux x86_64
When it looks for its runtime
Then it names linux-x64, and the repository's `.mirror-host/runtime/linux-x64` is the Development channel's fallback,
  a missing runtime gets the message that tells how to materialize it,
  and Linux on another architecture is still refused by name
```

## Tests First

- `("linux", "x86_64")` gives `linux-x64`; `("linux", "aarch64")` gives nothing; the macOS and Windows pairs are unchanged. The function takes the operating system as an argument so the Linux case is tested on the Mac.
- On the bench, the four `mirror_host_bridge` tests that panic today (`mirror_host_bridge.rs:642`) pass.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- `cargo test` on the bench goes from 5 failures to 1: the four bridge tests pass and the `/Volumes` test of the deletion guard remains, which DS-003 owns.
- The first-run screen's message changes from "not pinned for linux x86_64" to success, or to "No Mirror host runtime at ... Run: node scripts/mirror_host_pin.mjs materialize" when TS-2 has not run.

## Out Of Scope

- Where a built app keeps its resources on Linux: `bundled_resources_dir` returns the executable's folder there, which is not where an AppImage puts them (DS-004).
- ARM64.

## Validation

The Mac's `cargo test` passes in a clean environment; the Navigator runs `cargo test` on the bench and pastes the end of the output.

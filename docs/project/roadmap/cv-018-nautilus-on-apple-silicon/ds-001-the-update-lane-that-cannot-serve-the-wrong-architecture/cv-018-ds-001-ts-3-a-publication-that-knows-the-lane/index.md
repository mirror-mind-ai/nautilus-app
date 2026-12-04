[< Parent](../index.md)

# CV-018.DS-001.TS-3 - A Publication That Knows the Lane

**Status:** 🟢 Built on the branch (`50af6d59`); record in [the story](../index.md#what-was-built-ts-2-and-ts-3-2026-12-04)
**Type:** Technical Story

---

## Technical Story

In order that an arm64 release can be planned, staged and verified without touching the x64 one,
As the release tooling,
I want the plan, the staging and the verification to take an architecture and refuse an archive of the other one,
So that the only guard of an arm64 lane, its path, is backed by a check of what is in the archive.

## Acceptance Behavior

```text
Given the x64 architecture, or none
When a publication is planned, staged and verified
Then the paths, the archive name and the manifest are exactly those produced before this story

Given the arm64 architecture
When a publication is planned
Then the only lane is macos-arm64/<version>/latest.json, the archive is named with _arm64,
  and no path equals any x64 path

Given an archive whose executable is x86_64 offered to the arm64 lane, or the reverse
When it is staged
Then staging stops with the architecture it found and the one it expected, and nothing is written outside .tmp/
```

## Notes

The executable's architecture is read from the unpacked archive in a throwaway folder, without running it. Verification of a published lane (`verifyPublishedEndpoints`) takes the lanes of the architecture it is given.

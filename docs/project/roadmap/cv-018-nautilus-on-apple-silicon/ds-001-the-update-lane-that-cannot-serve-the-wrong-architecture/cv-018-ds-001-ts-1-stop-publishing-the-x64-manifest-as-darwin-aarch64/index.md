[< Parent](../index.md)

# CV-018.DS-001.TS-1 - Stop Publishing the x64 Manifest as `darwin-aarch64`

**Status:** 🟢 Built on the branch (`cf302804`), awaiting the Navigator
**Type:** Technical Story

---

## Technical Story

In order that no lane an arm64 app may poll holds an x64 manifest,
As the release tooling,
I want to publish the x64 archive only on the lanes x64 apps poll,
So that `darwin-aarch64` stops being a mislabeled copy and its name is not reused.

## Acceptance Behavior

```text
Given a plan for an x64 release
When its manifest paths are listed
Then they name darwin and darwin-x86_64 and no path with aarch64

Given the macOS release route
When its source is read
Then it holds no copy of the lanes: it reads the publisher's
```

Details and evidence: [the story's record](../index.md#what-was-built-ts-1-2026-12-04).

[< Parent](../index.md)

# CV-018.DS-002.TS-1 - An arm64 Release Build

**Status:** 🟢 Built on the branch (`ee4af50f`); record in [the story](../index.md#what-was-built-2026-12-04)
**Type:** Technical Story

---

## Technical Story

In order that the arm64 release bundle be made one way,
As the build,
I want one command that composes the user channel, the unsigned overlay, the arm64 update overlay and an ad hoc seal,
So so that no one assembles the arm64 configuration by hand and the preflight can read the result as an arm64 build.

Acceptance behavior is in the [plan](../plan.md) and the [test guide](../test-guide.md).

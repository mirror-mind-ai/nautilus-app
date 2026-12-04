[< Parent](../index.md)

# CV-018.DS-001.US-1 - Read the Plans of Both Lanes

**Status:** ✅ Done (accepted 2026-12-04)
**Type:** User Story

---

## User Story

In order to trust that an arm64 app can only be offered an arm64 build,
As the Navigator,
I want to read, from a dry run, the plan of the x64 lane and of the arm64 lane side by side,
So that I accept or refuse the lane before DS-002 builds anything for it.

## Acceptance Behavior

```text
Given the branch with TS-1 to TS-3
When the Navigator runs the two dry-run plans (the commands are in [the story](../index.md#dry-run-plans-for-us-1))
Then each plan lists its manifest paths, its archive name and its download, and the two share no path
```

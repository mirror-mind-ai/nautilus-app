[< Parent](../index.md)

# CV-018.DS-003.US-1 - Read the Plan and the Confirmation

**Status:** 🟡 Ready for the Navigator's reading ([the plan and a confirmation](../index.md#for-us-1-the-plan-and-a-confirmation))
**Type:** User Story

---

## User Story

In order to trust the route before it is used for real,
As the Navigator,
I want to read the dry-run plan and the confirmation of a fake run,
So that I see every file and URL it would touch and that x64 and Windows are not among them.

## Acceptance Behavior

```text
Given the branch with TS-1 to TS-4
When the Navigator runs the plan and reads the confirmation of the fake run (in [the story](../index.md#for-us-1-the-plan-and-a-confirmation))
Then every path, name and URL names arm64, and none is an x64 or Windows one
```

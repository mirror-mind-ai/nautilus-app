[< Parent](../index.md)

# CV-018.DS-004.US-2 - The Update to the Next Release

**Status:** ✅ Done 2026-12-19: the Navigator said the tester has updated through the app; the details of that run (the version he saw, whether his data was as before) were not given to this record.
**Type:** User Story

---

## User Story

In order to keep my arm64 Nautilus current without a new download,
As the tester,
I want the app to offer and install the next release by itself,
So that arm64 is a real channel and not a one-off.

## Acceptance Behavior

```text
Given the tester's arm64 app on release N and the next release N+1 published by the same route
When the app checks for updates
Then it offers N+1, installs it, reopens on N+1, and his data is as it was
```

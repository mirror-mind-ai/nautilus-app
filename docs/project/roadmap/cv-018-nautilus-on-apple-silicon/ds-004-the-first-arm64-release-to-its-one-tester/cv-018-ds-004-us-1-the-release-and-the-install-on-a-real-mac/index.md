[< Parent](../index.md)

# CV-018.DS-004.US-1 - The Release and the Install on a Real Mac

**Status:** ✅ Done 2026-12-19: the Navigator said the tester has updated through the app, which presupposes the install. The details of the install were not given to this record.
**Type:** User Story

---

## User Story

In order to use Nautilus natively on my Apple Silicon Mac,
As the tester,
I want to install the arm64 build in place of the Intel one,
So that it opens without Rosetta and keeps my work.

## Acceptance Behavior

```text
Given a release that carries the arm64 bundle, published by the route of DS-003
When the tester installs the arm64 DMG over the Intel app and opens it
Then it opens natively, shows the release's version, and his Journeys and Conversations are as they were
```

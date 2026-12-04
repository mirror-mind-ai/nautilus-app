[< Parent](../index.md)

# CV-018.DS-002.US-1 - Take the Bundle and Check It From Outside

**Status:** 🟡 Checked by the agent from outside; awaiting the Navigator's reading ([the table](../index.md#first-run-and-checks-from-outside-2026-12-04))
**Type:** User Story

---

## User Story

In order to accept the arm64 bytes before they are signed,
As the Navigator,
I want to download the artifact of a real run and check it without opening the app,
So that DS-003 signs bytes I have seen.

## Acceptance Behavior

```text
Given an artifact from a run of the workflow
When the Navigator checks it in an empty folder, with python3 -I and no execution of the app
Then the digests match the descriptor, the app is arm64 with the user channel's identity and name,
  the endpoint inside it is the macos-arm64 lane, the seal is ad hoc and verifies,
  and the archive holds the app at its top and nothing else
```

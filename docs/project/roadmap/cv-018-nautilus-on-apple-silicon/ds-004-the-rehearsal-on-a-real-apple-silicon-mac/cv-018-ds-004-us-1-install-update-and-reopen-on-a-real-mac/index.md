[< Parent](../index.md)

# CV-018.DS-004.US-1 - Install, Update and Reopen on a Real Mac

**Status:** 🟡 Candidate
**Type:** User Story

---

## User Story

In order to know that an arm64 Nautilus updates itself,
As the tester on an Apple Silicon Mac,
I want to install version N, be offered N+1 by the app, install it and reopen,
So that the Navigator can say that the arm64 update works on a real Mac.

## Acceptance Behavior

```text
Given the rehearsal app N installed outside /Applications, with the tester's data copied aside
When the rehearsal N+1 is on the host and the app checks for updates
Then the app offers N+1, installs it, reopens on N+1, and the tester's data is as it was
```

The written procedure is produced when TS-3 closes.

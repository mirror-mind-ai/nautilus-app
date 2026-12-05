[< Parent](../index.md)

# CV-016.DS-002.US-2 - Connect a Provider and Send a Turn

**Status:** 🟡 Candidate
**Type:** User Story

---

## User Story

As the Navigator,
I want to connect a provider on the bench and send a turn in a Journey,
So that I know the app works for the thing it is for on Linux.

## Outcome

Pi installs through the host, a provider connects with the Navigator's own credential, a turn is sent in a Journey, and its answer is read in the conversation.

## Acceptance Behavior

```text
Given US-1 and a credential the Navigator chooses to use on the bench
When the Navigator connects the provider and sends a turn
Then the answer appears in the conversation,
  and what stops it, if anything, is recorded with its message, its file and its owner
```

## Tests First

- There is no automated test: the story is the Navigator's act, and the evidence is the screen and the host's log.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Pi installs from the registry with the pinned lockfile and its version check passes, because the host runs it with its own Node.
- Claude Code's glibc binary starts on Mint.
- A sign-in that opens the browser may fail on the bench (`xdg-open`, no default browser in a clean Mint profile is possible); if so it is DS-003's.
- The credential is the Navigator's and stays in the guest; the guest, not the Mac's repository, holds it, and the Navigator decides whether to keep or remove it afterwards.

## Out Of Scope

- Self update (DS-005), voice (DS-006).

## Validation

The Navigator's own act and look; the agent records what was said and what the log shows.

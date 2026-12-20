[< Parent](../index.md)

# CV-015.DS-001.TS-6 - Prove the Fences

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order that adding a persona subject never weaken the Journey conversation that already works,
As the app's test suites,
I want tests that prove the fail-closed property, keep persona keys away from the Journey registry's
consumers, and hold a Journey turn to today's behavior,
So that the Navigator's main fear, destabilising the sync, is answered by evidence and not by hope.

## Outcome

- **The fail-closed test.** A persona key is sent on purpose through a seam left unbranched (the
  provisioning or the append path called as if it were a Journey). The Core refuses it
  (`unknown_journey`, `journey_mismatch`, or the reserved-prefix refusal), the app reports it, and no
  record is written to any Journey.
- **The registry audit.** The consumers in `src/app/App.tsx` and around it that look a key up in the
  Journey registry (Journey views, preferences, activity, deletion, appearance, setup gates, view
  memory) are listed in the story's evidence, and each either asks TS-1's module or is shown by a test
  never to receive a persona key. No Journey preference is written under a persona key.
- **The Journey regression.** A Journey turn's envelope, cwd, context call, append and settlement are
  pinned by tests that ran green before the persona code, and stay green after it.

## Acceptance Behavior

```text
Given a persona key on a seam that does not branch
When the turn or the provisioning runs
Then the Core refuses it, the app says so, and no Journey has a new conversation, message or memory

Given a persona conversation selected
When the app's views and preferences react to the selection
Then no Journey view, preference or activity record is read or written for the persona key

Given the app's full suites, the Rust suite and the Core's suites
When they run on the story's final state
Then they pass, with the Journey tests unchanged
```

## Scope

- The tests above, written as early as the code they guard.
- The audit list, kept in the story's evidence.

## Out Of Scope

- Rewriting the registry consumers beyond what the persona key requires.

## Validation

The suites in a clean environment with a throwaway `HOME`; afterwards, `front-door.log` and the
production home's `backups/` checked untouched.

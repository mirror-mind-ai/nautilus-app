[< Parent](../index.md)

# CV-015.DS-001.TS-5 - The Journey Turn Stays as It Is

**Status:** 🟡 Planned
**Type:** Technical Story (Part 1)

---

## Technical Story

In order that adding a persona subject never weaken the Journey conversation that already works,
As the app's test suites,
I want a Journey turn pinned by tests before the persona code, and persona keys kept away from the
Journey registry's consumers,
So that the Navigator's main fear, destabilising the sync, is answered by evidence and not by hope.

## Outcome

- **The Journey regression.** A Journey turn's envelope, cwd, context call, provisioning, append and
  settlement are pinned by tests that run green before the persona code and stay green after it, Part 1
  and Part 2 alike.
- **The registry audit.** The consumers in `src/app/App.tsx` and around it that look a key up in the
  Journey registry (Journey views, preferences, activity, deletion, appearance, setup gates, view
  memory) are listed in the story's evidence, and each either asks TS-1's module or is shown by a test
  never to receive a persona key. No Journey preference is written under a persona key.

## Acceptance Behavior

```text
Given the Journey turn tests written before the persona code
When the app's suites run at the end of Part 1 and again at the end of Part 2
Then they pass unchanged

Given a persona conversation selected
When the app's views and preferences react to the selection
Then no Journey view, preference or activity record is read or written for the persona key
```

## Scope

- The tests, written first; the audit list, kept in the evidence.

## Out Of Scope

- The fail-closed fence, which needs the Core (TS-9).
- Rewriting the registry consumers beyond what the persona key requires.

## Validation

The suites in a clean environment with a throwaway `HOME`; afterwards, `front-door.log` and the
production home's `backups/` checked untouched.

[< Parent](../index.md)

# CV-015.DS-006.TS-1 - Pin the Activity and Find What Drops a Persona

**Status:** 🟠 Implemented: built on 2026-12-23 as `940f0c5b`, waiting for the Navigator's validation
**Type:** Technical Story

---

## Technical Story

In order that showing a persona in Activity changes nothing for a Journey,
As the Driver,
I want tests that pin a Journey's Activity row, its groups, marks and conversations, and the collapsed rail's Journey tiles, before any change, and a real persona turn that shows what the runtime keeps under its key,
So that the stories after it build on what is known, not on what the code seems to do.

## Outcome

Written first, green on the code before any change: `deriveJourneyActivityInputs` and `activityGroupOf` for each state of a
Journey (working, finishing, finished with and without the answer opened, interrupted, failed, compacting, a message
held), the lines under a row, the Journey's recency, and the compact rail's Journey tiles. Then one real persona turn on
the dev pin, run by the agent against a rehearsal home, that reports whether the runtime state, the finished attention and
the turn outcome exist under the persona's key and what the completion tone, the waiting queue and compaction do with it.
The list of what drops a persona key (`recordAdmittedJourneyActivity`, `sanitizeWorkedConversations`, the fixed idle mark,
the rail) is checked against that and written into the plan.

## Acceptance Behavior

```text
Given the code before any change
When TS-1's pinning tests run
Then they pass

Given a real persona turn on the dev pin in a rehearsal home
When the state records are read under the persona's key
Then the plan says which exist, and no story relies on one that does not
```

## Scope

- The pins, then the real turn and the findings.

## Out Of Scope

- Any change to what the sidebar draws.

## Validation

The suites, and the findings recorded in the plan for the Navigator to read.

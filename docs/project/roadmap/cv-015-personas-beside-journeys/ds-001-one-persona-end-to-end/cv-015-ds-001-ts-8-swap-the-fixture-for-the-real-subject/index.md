[< Parent](../index.md)

# CV-015.DS-001.TS-8 - Swap the Fixture for the Real Subject

**Status:** 🟡 Planned
**Type:** Technical Story (Part 2)

---

## Technical Story

In order that the persona conversation rest on the real contract and the scaffolding leave no trace,
As the host bridge and the context seam,
I want the fixture's translation replaced by the persona subject of the Core changes, and the fixture
code deleted,
So that the Mirror row has the shape the design asks for and the skeleton's end-to-end tests pass on the
real Core.

## Outcome

- `mirror_host_bridge::ensure_conversation` and the append send the persona subject (TS-6's C1 and C2)
  instead of the fixture slug, and check the persona the Core returns.
- `mirror_context::prepare_turn` asks the Core to hold the persona (C3), so the doorman does not route
  away from it.
- The `persona-skeleton` feature, the fixture registration, the translation and the list filter for
  fixture slugs are deleted with their tests. A source guard shows no fixture name remains.
- The fence for rehearsal homes falls with the fixture: a persona conversation works in any home bound
  to a Core that has C1 to C3.
- A rehearsal home that ran Part 1 keeps its fixture Journey and Conversation as leftovers of a
  throwaway home; nothing migrates them.

## Acceptance Behavior

```text
Given the worktree on the dev pin with C1 to C4
When the Strategist's conversation is provisioned in a fresh rehearsal home
Then one Mirror Conversation exists with journey empty, the persona set and the host authority mark,
  and no fixture Journey exists

Given Part 1's end-to-end tests
When they run on the swapped code
Then they pass without change to their expectations about the three bodies

Given the app's source
When it is searched for the fixture's feature and slug
Then nothing is found
```

## Scope

- The swap at the bridge and the context seam, the deletion, the guard.

## Out Of Scope

- The fence test (TS-9) and the user-visible holding (US-2).

## Validation

Vitest and Cargo in a clean environment on the dev pin; a fresh rehearsal home read after a turn.

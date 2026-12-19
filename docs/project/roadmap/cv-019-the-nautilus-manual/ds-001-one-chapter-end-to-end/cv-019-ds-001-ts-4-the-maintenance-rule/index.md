[< DS-001](../index.md)

# CV-019.DS-001.TS-4 - The Maintenance Rule

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order to keep the manual true while the app changes,
As the repository's working agreements,
I want the rule, the Change Request line and the `covers:` header in force from the first page,
So that no later page is written without them.

## Outcome

`AGENTS.md` says that whoever changes what a person sees or does changes the manual page in the same commit, or the Change
Request says why not. The Change Request shape carries a **Manual** line: the pages touched, or `none: <reason>`. The first
page opens with `covers:`, naming the files its truth comes from. The tests of this rule are DS-006's.

## Acceptance Behavior

```text
Given AGENTS.md
When it is read
Then it holds the rule beside the one that keeps the architecture and roadmap documentation aligned

Given the Change Request conventions
When a Change Request is written
Then they say where the Manual line goes, and the Navigator reads it when validating

Given the chapter
When its header is read
Then covers: names files that exist
```

## Scope

- One bullet in `AGENTS.md`; the Manual line written in `refinement/collaboration-protocol.md` and in the practice of the
  index, since no Change Request template file exists (plan, decision 5).
- The Portuguese part of the rule (keeping `pt-BR` in step) arrives with DS-007, not here.

## Out Of Scope

- Any test that watches the rule (DS-006).

## Validation

Read by the Navigator; the `covers:` check is part of the automated tests.

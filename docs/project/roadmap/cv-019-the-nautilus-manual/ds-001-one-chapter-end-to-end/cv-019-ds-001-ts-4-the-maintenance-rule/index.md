[< DS-001](../index.md)

# CV-019.DS-001.TS-4 - The Maintenance Rule

**Status:** ✅ Done. Built on the branch (`46673e02`), in `main` by the merge `495c5300` (2026-12-20).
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

## What Was Built (2026-12-19)

On the branch `cv-019-the-nautilus-manual`: the red tests in `70b06ea8` (2 of 3 red; the `covers:` test passed at once, since
the chapter of US-2 already opened with it), the rule in `46673e02`.

- `AGENTS.md` has a bullet beside the one on aligned documentation: a change to what a person sees or does changes its page
  in `docs/manual/` in the same commit, English first, or the Change Request's **Manual** line says why.
- `docs/project/refinement/collaboration-protocol.md` has a section, "The Manual Line": the pages touched or `none: <reason>`,
  read by the Navigator at validation; a Pull Request on the light route says the same in its description.
- `manualMaintenanceRule.test.mjs` holds both texts and every shipped page to a `covers:` naming files that exist.

**Run**, in a clean environment: the whole frontend suite, 4143 passed and 12 failed in three files (`cv010DevTsHome`,
`linuxReleaseRoute`, `linuxUpdateRehearsal`), which pass alone, 33 of 33. The Rust suite was not run again: no Rust file changed.

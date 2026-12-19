[< DS-001](../index.md)

# CV-019.DS-001.US-2 — A Person Reads the Chapter on GitHub

**Status:** 🟡 Planned
**Type:** User Story

---

## User Story

As a person who found the repository,
I want to reach the chapter on installing and updating from the README and read it without any other page,
So that I can install Nautilus and know what to do when it does not start.

## Outcome

`docs/manual/index.md` exists and is linked from the README; it leads to `guide/install-and-update.md`, which opens with
`covers:`, is written from its sources, answers Q1, Q2, Q3 and Q5 on its own, and links every source it relies on.

## Acceptance Behavior

```text
Given the README on GitHub
When the person follows the manual link and then the chapter's
Then the chapter opens in two clicks and reads without the previous page

Given the chapter
When the person follows each link in it
Then every link resolves, and links to the builders' documents are full GitHub addresses

Given a fact of the chapter (a host, a file name, a system's floor)
When it is compared with its source
Then it agrees, and the chapter names the source
```

## Scope

- The manual's `index.md` (English, with the structure it will keep) and the one chapter.
- The chapter is written from `README.md`, `docs/release/windows-release.md`, `docs/release/linux-release.md`,
  `docs/release/macos-arm64-release.md`, CR295, CR298, CR317 and CR318, read again at writing time.

## Out Of Scope

- The other chapters, the translation and the language selector (DS-007).

## Validation

The Navigator's route and the link test of the [test guide](../test-guide.md).

[< DS-001](../index.md)

# CV-019.DS-001.TS-2 - The Manual as a Bundle Resource

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order to give the installed agent the manual of the version installed,
As the bundle of the app,
I want to lay the shipped part of `docs/manual/` into the bundle as a resource of its own,
So that the manual is read from the install and not from the repository.

## Outcome

Each channel's bundle carries `nautilus-manual/` beside `mirror-host/`: `SKILL.md` and `extension.mjs` at its root and
the shipped parts (`guide/`, `reference/`, `troubleshooting/`) beside them. `technical/` and the translations stay out.

## Acceptance Behavior

```text
Given the bundle configuration of each channel
When it is merged
Then it still carries mirror-host/ unchanged and adds the manual resource

Given the staged resource
When it is read
Then it holds only SKILL.md, extension.mjs and the shipped parts, no symlink, and no relative link of a shipped page leaves it

Given the pinned runtime
When the manual changes
Then no pin receipt changes
```

## Scope

- A staging step, with the discipline of `stageBundle` (all or nothing, symlinks refused), and the entry in the bundle
  configuration. Where the Rust shell finds the resource directory is read before the code is written.

## Out Of Scope

- The chapter itself, the skill's text (TS-3), embedding `technical/`.

## Validation

The automated tests of the [test guide](../test-guide.md).

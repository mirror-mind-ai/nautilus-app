[< DS-001](../index.md)

# CV-019.DS-001.TS-1 — The `--skill` Guard

**Status:** 🟡 Planned
**Type:** Technical Story

---

## Technical Story

In order to deliver the manual to the agent as a skill without letting Mirror's Python-era skills load again,
As the Pi turn constructor of the app,
I want to carry `--skill` for the app's own skill and for no other path,
So that the isolation of a turn in the 0.3 home is unchanged.

## Outcome

`every_pi_turn_is_built_isolated_in_the_0_3_home` asserts the narrower rule; a turn carries the bundled skill; nothing else
can carry a skill. This is the story recorded in the CV as "the `--skill` Guard", which was first captured as a Change
Request and withdrawn (2026-12-19) because it exists only for this capability.

## Acceptance Behavior

```text
Given the constructor of a Pi turn, with the bundled manual skill present
When a turn is built for a Journey
Then it carries --no-skills and exactly one --skill, whose path is under the app's resources

Given a skill path outside the resources, under a home, a Pi agent folder or a Mirror folder
When a turn is built with it
Then the constructor refuses it

Given a compaction or any other Pi invocation of the app
When it is built
Then it carries no --skill
```

## Scope

- Read Pi's loader and extension interface first; if a skill can be registered without the flag, prefer that and leave the
  test unchanged (the plan's decision 4). `--no-skills` already stops discovery, and Pi says explicit `--skill` paths still load.
- Narrow the second assertion; keep the one on `mirror_runtime_skill_paths`.
- Test first, seen failing.

## Out Of Scope

- Any other skill, Mirror's or the person's. The skill grants reading of the manual and no tool, write or network.

## Validation

The automated tests of the [test guide](../test-guide.md), in a clean environment.

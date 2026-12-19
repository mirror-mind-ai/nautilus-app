[< DS-001](../index.md)

# CV-019.DS-001.TS-1 - The Channel Without a Flag

**Status:** 🔵 In progress
**Type:** Technical Story

---

## Technical Story

In order to deliver the manual to the agent as a skill without letting Mirror's Python-era skills load again,
As the Pi turn of a Journey,
I want to load the app's own extension, which hands Pi the manual's folder through `resources_discover`,
So that the agent sees the `nautilus-manual` skill while every turn keeps `--no-skills` and carries no `--skill`.

## Outcome

`extension.mjs`, written in `docs/manual/_skill/` and laid at the root of the bundle's `nautilus-manual/` by TS-2, answers
`resources_discover` with the folder it lives in and registers nothing else. `manual_skill_extension` in
`src-tauri/src/manual_skill.rs` finds it in the bundle's resources only when `SKILL.md` is beside it, and a mediated turn passes
it to Pi with `--extension`, beside the person's extensions. The isolation test is unchanged. This story was first recorded in
the CV as "the `--skill` Guard", a narrowing of that test; reading Pi 1.4.0 found the route without the flag.

## Acceptance Behavior

```text
Given the manual's extension
When Pi registers it and fires resources_discover
Then it answers with the folder it lives in, and it registered no other handler

Given a resources folder
When it holds nautilus-manual/ with extension.mjs and SKILL.md
Then the turn is offered the extension; without either file, or without the folder, it is offered nothing and runs as before

Given the source of the app
When the isolation test reads it
Then it holds no "--skill" and no mirror_runtime_skill_paths, as before
```

## Scope

- The extension, the Rust function that finds it, and the wiring in a mediated turn. Test first, seen failing (`8634dab1`).
- The resources folder is the one the host runtime is found in (`platform::bundled_resources_dir`). A run from the cargo output
  folder has no manual until TS-2 lays it out.

## Out Of Scope

- Laying the resource into the bundle (TS-2) and the text of `SKILL.md` (TS-3).
- Any other skill, Mirror's or the person's. The extension grants no tool, write or network.

## Validation

The automated tests of the [test guide](../test-guide.md), in a clean environment.

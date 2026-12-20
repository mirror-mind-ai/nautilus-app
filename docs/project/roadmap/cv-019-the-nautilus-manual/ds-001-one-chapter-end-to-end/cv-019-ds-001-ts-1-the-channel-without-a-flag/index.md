[< DS-001](../index.md)

# CV-019.DS-001.TS-1 - The Channel Without a Flag

**Status:** ✅ Done. Built on the branch (`593216ac`), in `main` by the merge `495c5300` (2026-12-20).
**Type:** Technical Story

---

## Technical Story

In order to deliver the manual to the agent as a skill without letting Mirror's Python-era skills load again,
As the Pi turn of a Journey,
I want to load the app's own extension, which hands Pi the manual's folder through `resources_discover`,
So that the agent sees the `nautilus-manual` skill with no `--skill` flag on any turn.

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

## What Was Built (2026-12-19)

On the branch `cv-019-the-nautilus-manual` (worktree `~/.cache/nautilus-cv019`): the red tests in `8634dab1`, the change in
`593216ac`.

- `docs/manual/_skill/extension.mjs` registers one handler, `resources_discover`, which answers `{ skillPaths: [<its folder>] }`.
- `manual_skill_extension(resources_dir)` returns `nautilus-manual/extension.mjs` only when the file and `SKILL.md` are both there.
- A mediated turn finds the resources folder as the host runtime does (`platform::bundled_resources_dir`) and adds
  `--extension <path>` after the usage limits' extension, before Mirror's context.

**Run**, in a clean environment with a scratch `HOME`: the four tests of the story and the isolation test pass. The whole Rust
suite: 714 passed, 1 failed (`voice_transcription::...runs_component_and_deletes_temporary_audio_on_success_and_timeout`), which
passes when run alone. The whole frontend suite: 4129 passed, 6 failed in four files (`cv010DevTsHome`, `cv010HostPin`,
`cv013Ds003CarryState`, `privateUpdatePublish`), which pass alone, 61 of 61, with and without this change. They read as
timing under the full load, not as this change; not investigated further.

**What this does not show.** No bundle carries `nautilus-manual/` yet (TS-2), so no turn has loaded the extension and no
Pi has listed the skill. That Pi adds an extension's skill paths under `--no-skills` is read from its code, not seen; US-1 sees it.

## Correction (2026-12-20)

This page, the plan and the CV said every turn carries `--no-skills`. It does not: that flag is on the provisioning, title and
compaction calls, and an ordinary turn discovers the person's skills. The first run in a dev build listed 26 skills (`librarian`,
`mm-*`) and not `nautilus-manual`, which is how this was found. What the story builds is unchanged, since it needs no flag. What
is unproven is that the extension was loaded in that run: two dev apps were open, one of them from the shared checkout, which
has no manual extension.

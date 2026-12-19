[< DS-001](../index.md)

# CV-019.DS-001.TS-2 - The Manual as a Bundle Resource

**Status:** 🔵 In progress: red tests in `dfd9e2d0`; the placement below awaits the Navigator's word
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

- The entries in the stable bundle configuration, the lookup of a cargo run, and the self-containment tests. No staging step
  (see the placement below).

## Where the Manual Is Laid (proposed, 2026-12-19)

**Read in the code.** The runtime reaches a packaged app through one call, `prepareBundledBuild` in
`scripts/mirror_host_pin.mjs`, used by both build routes (`mirror_desktop_channel.mjs` for `build*`, `alpha_build.mjs`): it
stages `.mirror-host/bundle/<platform>/` and passes a `--config` whose `bundle.resources` adds `mirror-host/`, merged as a JSON
merge patch over `tauri.conf.json`, whose own resources hold only `../LICENSE`. No channel config touches `bundle.resources`.
`tauri:dev` stages nothing: in the Development channel `mirror_host_bridge::runtime_dir` falls back to the repository's
`.mirror-host/runtime/<platform>/`, which `materialize` builds. But `tauri-build` copies the stable config's resources beside the
executable of every cargo build (`target/debug/LICENSE` is there), which is also where Tauri's own resource folder is in
development. The app's `platform::bundled_resources_dir` repeats only the packaged rule, which on macOS names `target/Resources`.

**Proposed.**

- **The manual is declared once, in `tauri.conf.json`,** as a map: `_skill/SKILL.md` and `_skill/extension.mjs` to the root of
  `nautilus-manual/`, and each shipped part that exists (`guide/` first; `reference/` and `troubleshooting/` with their stories)
  to `nautilus-manual/<part>/`. Every build, packaged or cargo, then carries the same manual, from the same commit, with no
  staging step and nothing tied to the pin. A missing source fails the build, so a part is declared only when it exists, and a
  test fails when one exists undeclared.
- **In development the manual is the one `tauri-build` lays beside the executable.** The turn looks in the bundle's resources,
  then in the executable's folder (`manual_resource_dirs`), the first offering the skill wins. No repository fallback: the dev
  build reads the manual as built, as an installed app does, and an edit reaches it with the next build.
- **The self-containment guard is on the source,** since the map copies it as it is: no symlink, no relative link leaving what
  ships, nothing but the skill, its extension and the shipped parts. `mitLicenceShipped.test.mjs`, which asserts the stable
  resources hold only the licence, changes with this story.
- **A real `SKILL.md` must exist for any build to succeed,** so TS-2 lays a minimal one (name and description) and TS-3 writes it.

**Not decided here.** Whether the Windows install smoke checks the installed manual, as it checks the licence.

## Out Of Scope

- The chapter itself, the skill's text (TS-3), embedding `technical/`.

## Validation

The automated tests of the [test guide](../test-guide.md).

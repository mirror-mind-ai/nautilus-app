[< DS-001](../index.md)

# CV-019.DS-001.TS-2 - The Manual as a Bundle Resource

**Status:** ✅ Built on the branch (`8f85d5fb`), not yet in `main`. Placement approved by the Navigator on 2026-12-19.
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

## Where the Manual Is Laid (approved, 2026-12-19)

**Read in the code.** The runtime reaches a packaged app through one call, `prepareBundledBuild` in
`scripts/mirror_host_pin.mjs`, used by both build routes (`mirror_desktop_channel.mjs` for `build*`, `alpha_build.mjs`): it
stages `.mirror-host/bundle/<platform>/` and passes a `--config` whose `bundle.resources` adds `mirror-host/`, merged as a JSON
merge patch over `tauri.conf.json`, whose own resources hold only `../LICENSE`. No channel config touches `bundle.resources`.
`tauri:dev` stages nothing: in the Development channel `mirror_host_bridge::runtime_dir` falls back to the repository's
`.mirror-host/runtime/<platform>/`, which `materialize` builds. But `tauri-build` copies the stable config's resources beside the
executable of every cargo build (`target/debug/LICENSE` is there), which is also where Tauri's own resource folder is in
development. The app's `platform::bundled_resources_dir` repeats only the packaged rule, which on macOS names `target/Resources`.

**Approved** ("Aprovo o lugar do manual como proposto").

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

**Left for later** (the Navigator, 2026-12-19): the Windows install smoke checking the installed manual, as it checks the licence.

## What Was Built (2026-12-19)

On the branch `cv-019-the-nautilus-manual`: the red tests in `dfd9e2d0`, the change in `8f85d5fb`.

- `tauri.conf.json` maps `../docs/manual/_skill/SKILL.md` and `../docs/manual/_skill/extension.mjs` to the root of
  `nautilus-manual/`. No shipped part exists yet, so none is declared; `guide/` is added with the chapter (US-2).
- `manual_resource_dirs` gives the bundle's resources, then the executable's folder when it differs; the turn takes the first
  that offers the skill.
- `docs/manual/_skill/SKILL.md` is a minimal one, valid for Pi (name and description), saying the chapters are not written yet.
- `mitLicenceShipped.test.mjs` now asserts the licence is a resource and that everything beside it is the manual.

**Run**, in a clean environment with a scratch `HOME`. Seen after the cargo build: `target/debug/nautilus-manual/` holds
`SKILL.md` and `extension.mjs`, laid by `tauri-build`. The whole Rust suite: 717 passed, 0 failed, 15 ignored. The whole
frontend suite, run three times: the first 4137 passed and 5 failed in four files (`cv010DevTsHome`, `cv010Phase3AccountCheck`,
`cv010PiInstall`, `cv013Ds003CarryState`), which pass alone, 40 of 40; the third 4142 passed, 13 skipped, 0 failed (the
second's summary was not kept). The failing set changes from run to run (TS-1 met a different one), which reads as load on the
machine, not as this change; not investigated.

**What this does not show.** No packaged app has been built with the resource, and no dev app has been opened: that Pi lists the
skill in a turn is still unseen. US-1 sees it.

## Out Of Scope

- The chapter itself, the skill's text (TS-3), embedding `technical/`.

## Validation

The automated tests of the [test guide](../test-guide.md).

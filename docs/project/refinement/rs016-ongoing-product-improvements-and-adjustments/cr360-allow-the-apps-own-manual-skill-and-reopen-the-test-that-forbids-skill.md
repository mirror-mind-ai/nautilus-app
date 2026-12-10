[< RS016](index.md)

# CR360: Allow the App's Own Manual Skill, and Reopen the Test That Forbids `--skill`

**Status:** captured 2026-12-08
**Driver:** Navigator
**Requested:** on 2026-12-08, in this Journey, with CV-019: "registre no CR a reabertura do teste que proíbe `--skill`".

## Friction

CV-019 ([The Nautilus Manual](../../roadmap/cv-019-the-nautilus-manual/index.md)) delivers the manual to
the agent inside the installed app as one Pi skill, `nautilus-manual`, so that nothing is read until a
question asks. Pi takes a skill by `--skill <path>`. The app's turns are built by one constructor, and a
test holds that they carry no such flag.

`src-tauri/src/main.rs`, in `every_pi_turn_is_built_isolated_in_the_0_3_home` (around line 17541, read
on 2026-12-08):

```rust
assert!(!source.contains(concat!("mirror_runtime", "_skill_paths")), "Mirror's Python skills are loaded again");
assert!(!source.contains("\"--skill\""));
```

The first assertion forbids the function that handed Mirror's Python-era skills to Pi, which the Python
Core's retirement removed. The second forbids the flag itself, as a way of holding the first. The two are
not the same rule: the first protects the isolation of a turn from Mirror's skills, and the second also
forbids a skill the app ships itself. The test therefore cannot stay as written once CV-019 chooses the
skill as its channel, and it must not be worked around: it is the guard that keeps a Python-era skill
from loading again, and it has to keep doing that.

## Proposed

- **Narrow the second assertion to what it protects.** A turn may carry `--skill` for exactly one path,
  the app's own `nautilus-manual` skill, resolved from the bundle's resources, and for no other. The test
  asserts both halves: the flag appears only through one named function, and the path it passes is under
  the app's resource directory, never under a home, a Pi agent directory or a Mirror folder.
- **Keep the first assertion as it is.**
- **The skill grants reading of the manual and nothing else:** no tool, no write, no network.
- **Isolation unchanged.** The same constructor builds every turn and compaction. A test holds that a
  compaction does not carry the skill, since it answers no question.
- **If Pi has a way to load a skill that is not a flag** (an extension that registers it, as
  `mirror-context.mjs` is loaded), prefer it and leave the test untouched. DS-001 of CV-019 settles this
  by reading Pi's loader before any change here; this CR records the reopening only if the flag is the
  route.

## Test first

A failing test before the change: a turn built for a Journey carries `--skill` with the bundled manual
skill's path and nothing else; the same turn built with a skill path outside the resources is refused by
the constructor.

## Boundaries

- A Change Request to a guard. It is not authorization to load any other skill, Mirror's or the person's.
- No branch, merge, release or publication is granted by this document. Implementation waits for CV-019
  DS-001 and the Navigator's word.

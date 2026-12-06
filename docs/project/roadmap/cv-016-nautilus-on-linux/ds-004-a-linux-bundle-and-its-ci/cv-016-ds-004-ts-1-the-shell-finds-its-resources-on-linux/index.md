[< Parent](../index.md)

# CV-016.DS-004.TS-1 - The Shell Finds Its Resources on Linux

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06. Opened by [CR347](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr347-find-the-bundled-resources-on-linux.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that an installed or AppImage build finds its Mirror host runtime,
As the engineering team,
I want the shell to ask where Tauri puts bundled resources on each system,
So that the runtime is found in every layout the app can be shipped in.

## Outcome

A pure function takes the operating system, the executable and the `APPDIR` variable and names the resources folder: `Contents/Resources` on macOS, the executable's folder on Windows, `<exe>/../lib/<package name>` for an installed package on Linux and `$APPDIR/usr/lib/<package name>` inside an AppImage. `bundled_resources_dir` uses it, and every layout is tested on the Mac.

## Acceptance Behavior

```text
Given the shell on Linux in an installed layout, then in an AppImage, then run from the repository
When it looks for its bundled runtime
Then it looks in `<exe>/../lib/<name>` for the first, `$APPDIR/usr/lib/<name>` for the second,
  and for a run from source it keeps the Development channel's repository fallback, as before
```

## Tests First

- One test per layout, with the operating system as an argument, as DS-002.TS-4 did for the platform name. It first fails: the function does not exist and `bundled_resources_dir` returns the executable's folder off macOS.
- The package name is the product name Tauri uses (`Nautilus for Mirror`), read from the config in a test so that the two cannot drift.
- macOS and Windows answer as they do today.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Tauri's own resolver (`resource_dir_from` in `tauri-utils`) already knows the Linux layouts; the shell cannot call it, because `current_runtime_dir` runs without an `AppHandle`, so the rule is repeated here and pinned by tests.
- A folder with a space in its name (`Nautilus for Mirror`) is a path like any other for `Path`; the tests include it.

## Out Of Scope

- Building the AppImage (TS-2, US-1) and proving the runtime is found on the bench (US-1).
- A fallback search of several folders: the layouts are known, so a wrong one is an error with a message, not a search.

## Validation

The Mac's `cargo test` of the new tests passes in a clean environment, and nothing else in `platform` or `mirror_host_bridge` changes.

## Record

2026-12-06, by [CR347](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr347-find-the-bundled-resources-on-linux.md), commit `ca50e677` on `cv-016-nautilus-on-linux`. The test did not compile before the change; after it, the six layouts and the product-name check pass on the Mac (9 `platform`, 22 `mirror_host_bridge`, 18 `runtime_channel` tests). That a real AppImage's runtime is found is US-1's.

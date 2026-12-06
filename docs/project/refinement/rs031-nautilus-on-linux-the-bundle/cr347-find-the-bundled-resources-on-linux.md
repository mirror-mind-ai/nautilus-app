[< RS031](index.md)

# CR347: Find the Bundled Resources on Linux

**Status:** done 2026-12-06, validated by the Navigator ("Valido a CR347: feche-a como done"). On the branch `cv-016-nautilus-on-linux` (`ca50e677`), not merged into `main`, not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-004: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-004.TS-1.

## Friction

The story and its reasons are in [CV-016.DS-004.TS-1](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-ts-1-the-shell-finds-its-resources-on-linux/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

On the branch `cv-016-nautilus-on-linux` (fast-forwarded to `main` first), commit `ca50e677` (`src-tauri/src/platform.rs`, `mirror_host_bridge.rs`):

- Test first. `the_bundled_resources_are_where_tauri_puts_them_in_each_layout` names six layouts: macOS, Windows, a Linux installed package, an AppImage, an executable outside the AppDir with `APPDIR` set, and a run from the cargo output folder; and `each_channels_product_name_is_the_one_its_tauri_config_carries` reads the three Tauri configs and compares their `productName` with the channel's. Before the change it **did not compile**: `bundled_resources_dir_for` did not exist.
- Change: `bundled_resources_dir(exe, product_name)` reads `APPDIR` and calls the new pure function `bundled_resources_dir_for(os, exe, appdir, product_name, exists)`. On Linux it tries `<exe>/../lib/<product name>`, then `$APPDIR/usr/lib/<product name>`, and returns the executable's folder when neither exists (a run from the cargo output folder), as before. macOS and Windows answer as they did. `current_runtime_dir` passes the active channel's product name.
- Green on the Mac, in a clean environment: the 9 `platform` tests (the two new ones among them), the 22 of `mirror_host_bridge` and the 18 of `runtime_channel`.

That the runtime is found in a real AppImage is [US-1](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/cv-016-ds-004-us-1-build-the-appimage-and-run-it-on-the-bench/index.md)'s, on the bench.

## Not Done

- Not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

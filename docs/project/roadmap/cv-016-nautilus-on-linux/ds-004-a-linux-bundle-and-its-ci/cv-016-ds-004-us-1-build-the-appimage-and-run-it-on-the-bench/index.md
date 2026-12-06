[< Parent](../index.md)

# CV-016.DS-004.US-1 - Build the AppImage and Run It on the Bench

**Status:** ✅ Done. Run on the bench and validated by the Navigator on 2026-12-06. Opened by [CR349](../../../../refinement/rs031-nautilus-on-linux-the-bundle/cr349-build-the-appimage-and-run-it-on-the-bench.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want to build the AppImage on the Mint VM and run it from a folder of its own,
So that I see what a person would download and open.

## Outcome

On the bench the AppImage is built, its size and the build's time and disk use are measured, and it starts from a folder outside the repository, makes a Mirror, installs Pi, connects a provider and answers a turn. A second run, with a different mount, finds the same Mirror.

## Acceptance Behavior

```text
Given TS-1 and TS-2 on the bench and free disk for a release build
When the Navigator builds and runs the AppImage
Then the app opens on the first-run screen, makes a Mirror, answers a turn,
  and a second run finds the same Mirror and conversation
```

## Tests First

- There is no automated test: the story is the build and the run, and what they reach is the evidence of TS-1 and TS-2.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The build needs several GB beyond the clone and the development `target` folder.
- The bundler's tooling is downloaded at build time.
- The runtime is found at `$APPDIR/usr/lib/Nautilus for Mirror/mirror-host` if TS-1 is right.
- A second run mounts at another path and the Mirror is the same, because the runtime's path is never remembered.
- What may fail: FUSE (US-2 owns it), an AppImage start with no icon or menu entry (expected, desktop integration is not part of this story).

## Out Of Scope

- What the machine needs to run an AppImage (US-2) and the self update (DS-005).

## Validation

The Navigator's observation, step by step, with the size and the times he reads.

## Expectations Written Before the Run (2026-12-06)

**The bench.** The Linux Mint VM with the clone at `~/nautilus-app`, with the patches of DS-002, DS-003 and now TS-1 and TS-2 applied. The runtime is laid out (`check` reads READY). The build is the user channel without the updater signature, `npm run tauri:build:user:unsigned`, which stages the `linux-x64` runtime and builds the targets of `tauri.linux.conf.json`, the AppImage alone. The AppImage is run with a `HOME` of its own (`~/appimage-home`), so no Mirror of the development runs is touched.

| # | Step | Expected |
|---|------|----------|
| B1 | Before anything: `df -h /` and the sizes of `~/nautilus-app/src-tauri/target`, `node_modules`, `~/.cargo` and `~/.rustup` | The free space is recorded. A release build needs several GB more than is there; if less than about 10 GB is free, the debug build in `target/debug` (rebuilt by `tauri:dev` when needed) is what is removed first |
| B2 | Apply the patch and run the two checks of the story's tests on the VM (`vitest` on `linuxAppImageOnly` and `cargo test platform`) | Both green on Linux, as on the Mac |
| B3 | Build: `npm run tauri:build:user:unsigned`, timed | Exit 0 after many minutes (the first release build compiles everything again in release mode, on two CPUs) and an `.AppImage` under `src-tauri/target/release/bundle/appimage/`. If it stops while stripping the binary (a known failure of the bundler's old `strip` on newer systems), the build is repeated with `NO_STRIP=true` and that is written down |
| B4 | The file: its name, its size, and `--appimage-extract` into a scratch folder to list the resources | A name like `Nautilus for Mirror_0.4.0-alpha.36_amd64.AppImage`; a size in the low hundreds of MB (the runtime holds a Node of about 120 MB unpacked); `usr/lib/Nautilus for Mirror/mirror-host/` holds `host.mjs`, `node/`, `pin-receipt.json`, `pi/`, `anthropic/` and `bin/`, and no updater artifact is made |
| B5 | Copy it to `~/appimage-test/`, make it executable and start it with `HOME=~/appimage-home` | The first-run screen. **If it refuses with a message about `libfuse.so.2`, that message is copied exactly** (it is US-2's finding) and the start is repeated with `--appimage-extract-and-run`, so the rest of the story can go on |
| B6 | Create a Mirror, let Pi install, connect Claude Code (the login opens the browser from this session), create a Journey, send a turn | The turn is answered: the bundled runtime was found in the AppImage (TS-1) |
| B7 | Close the app, start the AppImage again with the same `HOME` | The Mirror, the Journey and the conversation are there, and the mount path was different the second time (shown by `mount \| grep -i nautilus`, or `ps` of the running process) |
| B8 | Afterwards: free space again, and the size of `~/appimage-home` | Recorded |

For each step the Navigator says what happened and pastes the numbers; a step that is as expected can be a word. What fails is a finding with an owner, written, not fixed in this story.

## Record: the bench run, 2026-12-06

The Navigator applied the patch of CR347 and CR348 in the VM clone (`git am --3way`; on the VM the commits are `2d02463c` and `8145dc42`) and ran the steps. What he pasted, and the words he used:

| # | Result | Evidence |
|---|--------|----------|
| B1 | **Recorded** | Before: `/dev/sda2` 29G, 16G used, **12G free**; `target` 2.9G, `node_modules` 125M, `~/.cargo` 340M, `~/.rustup` 1.5G |
| B2 | **Confirmed** | `linuxAppImageOnly` 3 passed on the VM; `cargo test platform` 13 passed, 0 failed |
| B3 | **Confirmed, with the numbers** | `npm run tauri:build:user:unsigned` finished the `release` profile in **11m 32s** and the whole command took **15m 10s** (user 23m 14s). The bundler patched the executable "with bundle type information: appimage", downloaded its tools from GitHub (AppRun, linuxdeploy, its GTK, GStreamer and AppImage plugins) without trouble, and made one bundle. **`NO_STRIP` was not needed**, so the failure predicted for `strip` did not happen. The build printed 9 dead-code warnings for code that only macOS uses (`DesktopLifecycleAction`, `desktop_lifecycle_reopen_action`, `KEYCHAIN_ACCOUNT`, `evaluation_conflicts_with_running_application` and five more) |
| B4 | **Confirmed, with the numbers** | `Nautilus for Mirror_0.4.0-alpha.36_amd64.AppImage`, **127 MB**, and an `AppDir` beside it; no updater artifact (the build is unsigned, as planned). Extracted, `usr/lib/Nautilus for Mirror/mirror-host/` holds `anthropic`, `bin`, `host.mjs`, `mirror-context.mjs`, `node`, `node_modules`, `pi`, `pi-auth.mjs`, `pi-install.mjs`, `pin-receipt.json`: the runtime, where TS-1 looks for it |
| B5 | **Confirmed**, on his word | "Abriu na tela de primeiro uso corretamente": the AppImage started on this Mint **without a FUSE refusal**, so the FUSE question of the plan did not appear on this machine (see below) |
| B6 | **Confirmed**, on his word | "Tudo funcionou. Turno enviado": a Mirror, Pi, the provider and a turn, from the AppImage |
| B7 | **Confirmed in part** | "Reiniciou corretamente exibindo a conversa iniciada": the second run found the conversation. The mount shown is `nautilus.AppImage on /tmp/.mount_nautilLNCoco type fuse.nautilus.AppImage (ro,nosuid,nodev,relatime,...)`, and `ps` shows the host running from it: `/tmp/.mount_nautilLNCoco/usr/lib/Nautilus for Mirror/mirror-host/node/bin/node ... mirror-host/host.mjs`. **The first run's mount path was not captured**, so that the path changed between runs is expected (a mount is made anew) and not observed |
| B8 | **Recorded** | After: **8.8G free** of 29G (19G used, so the build and its outputs took about 3 GB), `~/appimage-home` 159M |

**What the run proves.** TS-1 holds in a real AppImage: the shell found the bundled runtime at `usr/lib/Nautilus for Mirror/mirror-host` inside the mount, and the app made a Mirror and answered a turn from it. The AppImage is **127 MB**, and the whole path from a patched clone to a running AppImage is 15 minutes of build on two CPUs.

**What it does not prove about FUSE.** The mount line shows the AppImage mounted through `fuse.nautilus.AppImage`, so FUSE 2 was there and worked. This VM is not a pristine stock install (it has the build tools of the setup guide and what they pulled in), so that stock Mint 22 has `libfuse2` is **not shown yet**: US-2 reads which package provides `libfuse.so.2` here and whether it came with the system or with something installed since, and then removes it to see the refusal.

Validated by the Navigator on 2026-12-06 ("Valido a CR348 e a CR349: feche-as como done, e feche a US-1").

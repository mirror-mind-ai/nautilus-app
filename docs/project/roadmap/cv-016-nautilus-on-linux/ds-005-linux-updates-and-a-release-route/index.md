[< CV-016](../index.md)

# CV-016.DS-005 - Linux Updates and a Release Route

**Status:** ✅ Done 2026-12-07, every story validated by the Navigator; merged into `main` on 2026-12-07 by `a567a853` (`--no-ff`, on the Navigator's word; on the merged result `tsc` 0 errors and the frontend suite 448 files, 3831 passed, 10 skipped; no Rust file changed since the last `cargo test`); nothing is pushed. Selected by the Navigator on 2026-12-06 ("Seleciono a DS-005"). The [plan](plan.md) was approved on 2026-12-06 with its six decisions as proposed (the bare AppImage, a local rehearsal, a third route, the stable name and the Preview status without a `get.sh`, the text for the site, the same updater key); the refinement stream [RS032 (now part of RS030)](../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/index.md) carries one CR per story (CR352 to CR356).

## Outcome

A tagged build of the AppImage is signed with the updater key outside CI, published at the Linux targets of the updater endpoint, and an installed AppImage updates itself in place, restarts into the new version and keeps its Journeys. The route that does it is written down and tested, as the Windows one is. It is the second of the two stories of the self-update half of the bar of basic use (DS-004 was the first).

## Stories


| Code | Story | Type | Status |
|------|-------|------|--------|
| TS-1 | The pure parts of the Linux route: names, addresses, manifests, the descriptor's check | Technical Story | ✅ Done |
| TS-2 | The route's stages: `plan`, `prepare`, `publish`, proven against fixtures | Technical Story | ✅ Done |
| US-1 | The AppImage updates itself on the bench | User Story | ✅ Done |
| US-2 | What a person meets when the update cannot happen | User Story | ✅ Done |
| TS-3 | The Linux floor and the release guide | Technical Story | ✅ Done |

## Done Condition

Every story is done, the bench shows an installed AppImage offered an update by a local server, verifying its signature, replacing itself in place and restarting into the new version with its Journeys, the refusals are seen (a signature of another key, a folder the person cannot write), and the route is tested against fixtures. Pushing a tag, running the workflow on GitHub and publishing to `updates.mirrormind.sh` are separate, authorized acts and are not part of this delivery story.

## Reading at Closing (2026-12-07)

**What the delivery proves.** On the bench, an AppImage offered an update by a local server verified its signature, replaced itself in place, restarted into the new version and kept its conversation, from the mounted mode and from the extraction mode (US-1). A signature of another key, a folder that cannot be written and a cut download each left the AppImage intact and the app open (US-2). The route (`plan`, `prepare`, `publish`) is tested against fixtures, the floor is recorded in `config/linux-compatibility.json` beside the macOS one, and `docs/release/linux-release.md` exists, with a test that keeps it equal to the code (TS-1, TS-2, TS-3).

**What stays open, with its owner.**

| Open | Owner |
|---|---|
| The words of the refusals: the folder, the cut download and a restart without the mount helper | [CR357](../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr357-say-why-a-linux-update-could-not-be-installed.md), captured, to decide |
| The workflow and the route have never run on GitHub, the real `gh`, the real host or a real workflow artifact; the build libraries on Ubuntu 22.04 are unmeasured | A tag or manual run is a separate authorized act |
| Signing with the real updater key and publishing at `updates.mirrormind.sh` | The first release through this route, on the Navigator's word |
| Release notes and the download page text (the `fuse3` requirement, the variable and not the flag, the Preview status) | The site Journey, by hand-off |
| Other distributions, Wayland, ARM64, a double click without the mount helper, the first start after boot, a power cut during replacement, a full disk | Not measured |
| `GStreamer element appsink not found` at every start; voice | DS-006 |
| The old mount and a 406 MB extraction left in `/tmp` after an update; a home copied by hand does not load; nine dead-code warnings for macOS-only code | Notes, no CR |

**Merge and push.** Merged on 2026-12-07 (`a567a853`); pushing stays the Navigator's word. The text for the site is in [the hand-off](../../../explorations/linux-text-for-the-site/index.md), behind a gate.

## After the First Publication (2026-12-07)

[v0.4.0-alpha.37](../../../../releases/v0.4.0-alpha.37.md) went out on the four routes the same day (Intel, Windows, Apple chip and, for the first time, Linux), each verified; the release branch was merged into `main` by `6ae44fe8`, not pushed. The workflow ran on GitHub on `main` (run 47809063146) and on the tag, and the route's `prepare` and `publish` ran against the real `gh` and the real host. On the bench, the AppImage downloaded from the stable address matched the published `SHA256SUMS` (`f94ea21c...`), opened in about a second with its version `0.4.0-alpha.37` and the last conversation. Not yet seen: an update of an installed AppImage by the real endpoint, which needs a release after this one.

## A Clean Install From the Site (2026-12-07)

The Navigator ran the published AppImage on a clean clone of the Mint VM (Linux Mint 22.3, x86_64, no build tools, no Mirror, no Nautilus data, a setuid `fusermount3` already there), following the site and not the bench's shortcuts.

| Step | Measured |
|---|---|
| The site | The Linux button and the "Download and run on Linux (Preview)" text were there and matched the guide |
| The file | A browser download put `nautilus-latest-amd64.AppImage` in `~/Downloads` with the published hash (`f94ea21c...`) and no `SHA256SUMS`: the button gives the AppImage alone |
| A double click as downloaded | **Nothing happens**, and the file manager shows no dialog, because the file is not executable |
| A double click after marking it executable (Properties, Permissions) | The app opens |
| The site's five terminal lines, as written (`curl`, `sha256sum -c`, `chmod +x`, run) | The hash check said `OK` and the app opened, with no changed `HOME` |
| First use to a turn | The Mirror was made, a provider connected and a turn ran without problems |
| Terminal noise at every start | `libEGL`/`ZINK` (a virtual machine without a GPU), the missing `xapp-gtk3-module` theme module, and a `gvfs` module that needs a newer `g_task_set_static_name` than the glib the AppImage carries; none stopped anything |

**Findings:** (1) the site says how to run it from a terminal and does not say how to make the file executable from the file manager (Properties, Permissions, "Allow this file to run as a program"), which is where a person who double clicks stops; the hand-off to the site Journey is the place to say it. (2) The button's download has no `SHA256SUMS` beside it. (3) The `gvfs` line is new and harmless; it is noted, not a CR.

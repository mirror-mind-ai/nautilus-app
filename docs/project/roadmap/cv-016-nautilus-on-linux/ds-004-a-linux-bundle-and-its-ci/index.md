[< CV-016](../index.md)

# CV-016.DS-004 - A Linux Bundle and Its CI

**Status:** 🔵 In progress. Selected by the Navigator on 2026-12-06 ("Seleciono a DS-004"). The [plan](plan.md) was approved on 2026-12-06 as written (the AppImage x86_64, the build on Ubuntu 22.04, the FUSE question measured on the bench before the route is chosen, the `.deb` as the fallback); the refinement stream [RS031](../../../refinement/rs031-nautilus-on-linux-the-bundle/index.md) carries one CR per story (CR347 to CR351).

## Outcome

There is a Linux artifact a person can install and the updater can replace, built by CI the way the Windows installer is. It is the first of the two stories of the self-update half of the bar of basic use (DS-005 is the other).

## Stories

| Code | Story | Type | Status |
|------|-------|------|--------|
| TS-1 | The shell finds its resources on Linux | Technical Story |
| TS-2 | The bundle config names the AppImage | Technical Story |
| US-1 | Build the AppImage and run it on the bench | User Story |
| US-2 | Know what the AppImage needs from the machine | User Story |
| TS-3 | A workflow builds the Linux release on a runner | Technical Story |

## Done Condition

Every story is done, the bench shows the AppImage built, started, making a Mirror and answering a turn, the FUSE question has a measured answer written down, and every failure met on the way is recorded with its owner. Signing, the manifest and the update itself are DS-005.

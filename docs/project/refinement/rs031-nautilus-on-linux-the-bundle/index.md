[< Refinement Workbench](../index.md)

# RS031 - Nautilus on Linux: the Bundle

**Status:** closed 2026-12-19 by the Navigator's approval of the review of the workbench against the roadmap: it held no open Change Request. Its CRs keep their files and numbers.

## Framing

Opened by the Navigator on 2026-12-06, after approving the plan of CV-016.DS-004: "Abra a RS com uma CR por história". It carries the small, test-first changes of [CV-016.DS-004](../../roadmap/cv-016-nautilus-on-linux/ds-004-a-linux-bundle-and-its-ci/index.md), one Change Request per story, built on the branch `cv-016-nautilus-on-linux` (fast-forwarded to `main` after the merge of DS-003) and checked on the Linux bench. CR346 was taken by RS016 while this stream was being opened, so the numbers start at CR347.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 347 | [CR347](cr347-find-the-bundled-resources-on-linux.md): Find the Bundled Resources on Linux | done | TS-1 of DS-004; validated 2026-12-06 |
| 348 | [CR348](cr348-name-the-appimage-in-the-bundle-config.md): Name the AppImage in the Bundle Config | done | TS-2 of DS-004; validated 2026-12-06 |
| 349 | [CR349](cr349-build-the-appimage-and-run-it-on-the-bench.md): Build the AppImage and Run It on the Bench | done | US-1 of DS-004; validated 2026-12-06 |
| 350 | [CR350](cr350-know-what-the-appimage-needs-from-the-machine.md): Know What the AppImage Needs from the Machine | done | US-2 of DS-004; validated 2026-12-06 after the bench run; no code; FUSE route chosen |
| 351 | [CR351](cr351-build-the-linux-release-in-a-workflow.md): Build the Linux Release in a Workflow | done | TS-3 of DS-004; validated 2026-12-06 after the steps ran by hand on the bench; not run on GitHub |

Each CR carries one story of DS-004, in the order of the plan: TS-1, TS-2, US-1, US-2, TS-3.

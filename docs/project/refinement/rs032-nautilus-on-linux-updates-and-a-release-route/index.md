[< Refinement Workbench](../index.md)

# RS032 - Nautilus on Linux: Updates and a Release Route

**Status:** active

## Framing

Opened by the Navigator on 2026-12-06, after approving the plan of [CV-016.DS-005](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/index.md) with its six decisions: "Abra a RS com uma CR por história". It carries the small, test-first changes of that story, one Change Request per story, built on the branch `cv-016-nautilus-on-linux` (which already holds the merge of DS-004 from `main`) and checked on the Linux bench. The numbers start at CR352: the refinement directories and every branch were listed first, and CR351 was the last taken.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 352 | [CR352](cr352-build-the-pure-parts-of-the-linux-route.md): Build the Pure Parts of the Linux Route | done | TS-1 of DS-005; validated 2026-12-06 |
| 353 | [CR353](cr353-run-the-linux-route-end-to-end-against-fixtures.md): Run the Linux Route End to End Against Fixtures | done | TS-2 of DS-005; validated 2026-12-06 |
| 354 | [CR354](cr354-update-the-appimage-in-place-on-the-bench.md): Update the AppImage in Place on the Bench | done | US-1 of DS-005; validated 2026-12-06 after the bench run B1 to B11 |
| 355 | [CR355](cr355-see-the-refusals-of-the-linux-update.md): See the Refusals of the Linux Update | done | US-2 of DS-005; validated 2026-12-07 after the bench run R1 to R7; its finding is CR357 |
| 356 | [CR356](cr356-write-the-linux-release-guide-and-record-the-floor.md): Write the Linux Release Guide and Record the Floor | in_progress | TS-3 of DS-005; built and checked on the Mac, waiting for validation |
| 357 | [CR357](cr357-say-why-a-linux-update-could-not-be-installed.md): Say Why a Linux Update Could Not Be Installed | captured | found in US-2 of DS-005; nothing built |

Each CR carries one story of DS-005, in the order of the plan: TS-1, TS-2, US-1, US-2, TS-3. CR357 is not a story: it is the finding of US-2, captured on the Navigator's word.

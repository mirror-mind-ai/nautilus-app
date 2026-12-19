[< Refinement Workbench](../index.md)

# RS030 - Nautilus on Linux Fixes and Improvements

**Status:** active, waiting for CR345, CR357 and CR380 (captured); every story of DS-003 and DS-005 is done

## Framing

Opened by the Navigator on 2026-12-06, after approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". It carries the small, test-first changes of [CV-016.DS-003](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/index.md), one Change Request per story, built on the branch `cv-016-nautilus-on-linux` (fast-forwarded to `main` after the merge of DS-002) and checked on the Linux bench. The numbering follows RS029, which ended at CR334.

This RS is the union, made on 2026-12-18 at the Navigator's word, of RS030 (Nautilus on Linux: the Shell) and RS032 (Nautilus on Linux: Updates and a Release Route), which carried the same capability on the same branch. Opened by the Navigator on 2026-12-06 after approving the plan of [CV-016.DS-005](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/index.md) with its six decisions, the second half carries the small, test-first changes of that story, one Change Request per story; its numbers start at CR352, after the refinement directories and every branch were listed and CR351 was the last taken. The CR numbers and files were kept as they were. RS031 (the Bundle) is not part of the union.



## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 335 | [CR335](cr335-close-the-window-quits-on-linux.md): Close the Window Quits on Linux | done | TS-1 of DS-003; validated 2026-12-06 |
| 336 | [CR336](cr336-test-the-folder-refusal-with-a-path-that-exists-everywhere.md): Test the Folder Refusal with a Path That Exists Everywhere | done | TS-2 of DS-003; validated 2026-12-06, 677 passed on the bench |
| 337 | [CR337](cr337-close-the-window-and-the-app-ends-on-the-bench.md): Close the Window and the App Ends on the Bench | done | US-1 of DS-003; validated 2026-12-06 |
| 338 | [CR338](cr338-links-and-files-open-from-the-app-on-linux.md): Links and Files Open from the App on Linux | done | US-2 of DS-003; validated 2026-12-06 |
| 339 | [CR339](cr339-attach-an-image-and-a-file-on-linux.md): Attach an Image and a File on Linux | done | US-3 of DS-003; validated 2026-12-06; A3 refuted with its cause, it is CR345 |
| 340 | [CR340](cr340-come-back-to-my-work-on-linux.md): Come Back to My Work on Linux | done | US-4 of DS-003; validated 2026-12-06 |
| 345 | [CR345](cr345-paste-an-image-on-linux-through-the-native-clipboard.md) | captured | found in US-3; the Linux webview gives the page no clipboard image |
| 352 | [CR352](cr352-build-the-pure-parts-of-the-linux-route.md): Build the Pure Parts of the Linux Route | done | TS-1 of DS-005; validated 2026-12-06 |
| 353 | [CR353](cr353-run-the-linux-route-end-to-end-against-fixtures.md): Run the Linux Route End to End Against Fixtures | done | TS-2 of DS-005; validated 2026-12-06 |
| 354 | [CR354](cr354-update-the-appimage-in-place-on-the-bench.md): Update the AppImage in Place on the Bench | done | US-1 of DS-005; validated 2026-12-06 after the bench run B1 to B11 |
| 355 | [CR355](cr355-see-the-refusals-of-the-linux-update.md): See the Refusals of the Linux Update | done | US-2 of DS-005; validated 2026-12-07 after the bench run R1 to R7; its finding is CR357 |
| 356 | [CR356](cr356-write-the-linux-release-guide-and-record-the-floor.md): Write the Linux Release Guide and Record the Floor | done | TS-3 of DS-005; validated 2026-12-07 |
| 357 | [CR357](cr357-say-why-a-linux-update-could-not-be-installed.md): Say Why a Linux Update Could Not Be Installed | captured | found in US-2 of DS-005; nothing built |
| 380 | [CR380](cr380-say-what-linux-is.md): Say What Linux Is | captured | was CV-016.DS-007; opened when CV-016 closed, 2026-12-19 |

Each CR carries one story, in the order of the plan of its DS: TS-1, TS-2, then US-1 to US-4 for DS-003; TS-1, TS-2, US-1, US-2, TS-3 for DS-005. CR345 and CR357 are not stories: they are findings of US-3 of DS-003 and of US-2 of DS-005, captured on the Navigator's word.

[< Refinement Workbench](../index.md)

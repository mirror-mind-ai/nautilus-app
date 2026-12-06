[< Refinement Workbench](../index.md)

# RS030 - Nautilus on Linux: the Shell

**Status:** active, waiting for CR345 (captured); every story of DS-003 is done (merged into `main` by `7e54b171`)

## Framing

Opened by the Navigator on 2026-12-06, after approving the plan of CV-016.DS-003: "Abra a RS com uma CR por história". It carries the small, test-first changes of [CV-016.DS-003](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/index.md), one Change Request per story, built on the branch `cv-016-nautilus-on-linux` (fast-forwarded to `main` after the merge of DS-002) and checked on the Linux bench. The numbering follows RS029, which ended at CR334.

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

Each CR carries one story of DS-003, in the order of the plan: TS-1, TS-2, then US-1 to US-4.

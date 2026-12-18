[< CV-016](../index.md)

# CV-016.DS-003 - A Shell That Behaves on Linux

**Status:** ✅ Done. Closed on 2026-12-06 with the Navigator's word ("Feche a DS-003"). Selected by the Navigator the same day ("Seleciono a DS-003"); the branch `cv-016-nautilus-on-linux` was merged into `main` by `7e54b171`. The [plan](plan.md) was approved on 2026-12-06 as written; the refinement stream [RS030](../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/index.md) carries one CR per story (CR335 to CR340).

## Outcome

The window and the desktop behave on Linux as a person expects: closing the window quits, links and files open, a file can be attached, and work is there after a restart. It is the second of the two stories that carry the bar of basic use (DS-002 was the first; self update is DS-004 and DS-005).

## Stories

| Code | Story | Type | Status |
|------|-------|------|--------|
| [CV-016.DS-003.TS-1](cv-016-ds-003-ts-1-closing-the-window-quits-on-linux/index.md) | Closing the window quits on Linux | Technical Story | ✅ Done |
| [CV-016.DS-003.TS-2](cv-016-ds-003-ts-2-the-folder-refusal-is-tested-with-a-path-that-exists-everywhere/index.md) | The folder refusal is tested with a path that exists everywhere | Technical Story | ✅ Done |
| [CV-016.DS-003.US-1](cv-016-ds-003-us-1-close-the-window-and-the-app-ends/index.md) | Close the window and the app ends | User Story | ✅ Done |
| [CV-016.DS-003.US-2](cv-016-ds-003-us-2-links-and-files-open-from-the-app/index.md) | Links and files open from the app | User Story | 🟡 Planned |
| [CV-016.DS-003.US-3](cv-016-ds-003-us-3-attach-an-image-and-a-file/index.md) | Attach an image and a file | User Story | 🟡 Planned |
| [CV-016.DS-003.US-4](cv-016-ds-003-us-4-come-back-to-my-work/index.md) | Come back to my work | User Story | 🟡 Planned |

## Done Condition

Every story is done, the bench proves what the plan lists, and every failure met on the way is recorded with its owner.

## Reading of the Bench (2026-12-06)

**What the bench proved.** On Linux Mint Xfce (WebKitGTK 2.52.6, x86_64), the dev app from source:

- **Closing the window quits.** With nothing running the process ended and `ps` came back empty; with a turn running a confirmation appeared, `Cancel` kept the turn and `Quit anyway` ended the app with no Pi child left (US-1, after CR335).
- **Links and files open.** A link in a reply, including the bold one, opens the browser; a file opens in its program; the documentation browser's open file, containing folder and open folder work; the folder chooser opens, so the desktop portal is there; a `file:` or `javascript:` link opens nothing (US-2).
- **Files attach by dragging and by the button,** the agent answers about what was attached, and what cannot be attached is refused with a reason (US-3).
- **The work comes back after a restart:** the Journey, its whole conversation, the draft, the tree and the file selected, the window, a resumed agent session, the canvas, a second Journey with its own place, and a hard exit with nothing lost (US-4).
- **The Rust suite passes on the bench:** `677 passed; 0 failed` after the `/Volumes` fixture was made to exist on every system (TS-2). On the merged `main` on the Mac: 3768 passed in the frontend suites and 677 in `cargo test`, in a clean environment.

**What the bench found, and who owns each finding.**

| Finding | Owner |
|---|---|
| A bare absolute path with a space in it is cut at the first space and does not link, in every system; the same path in backticks links | [CR344](../../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr344-make-a-bare-path-with-a-space-in-it-a-link.md), RS016, captured, for a release of improvements for every platform |
| A pasted image attaches nothing: the Linux web view gives the page no clipboard image (the clipboard held it, LibreOffice pasted it) | [CR345](../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr345-paste-an-image-on-linux-through-the-native-clipboard.md), captured; it needs a native clipboard library, so DS-004's packaging is involved |
| A file copied in the file manager pastes as its path in text, not as an attachment | Decided by the Navigator: it stays as it is; dragging and the button are the ways |
| "Open containing folder" opens the folder and does not select the file on Linux | A known difference, not a failure; `xdg-open` cannot select |
| The attach chooser's title is the literal "Anexar arquivos", in Portuguese; read in the code, not reported seen | A small note, with no CR; to be seen the next time the chooser is looked at |

**What was the bench's, not the app's.** `xdg-open` found no browser under `env -i` (the desktop's variables were dropped), a changed `HOME` hid the Mirror (the app keeps its state under the `HOME` it runs with), and a runtime built before a change to `mirror-host/` needs `materialize --replace`. All three are in the setup guide's Linux section.

**What stays for DS-004 and DS-005.**

- **DS-004, the Linux bundle and its CI:** the artifact (the AppImage proposal), FUSE, where a built app keeps its resources (`bundled_resources_dir` returns the executable's folder off macOS, which is not where an AppImage puts them), the native clipboard library if CR345 is built, and the CI. The artifact choice and FUSE block DS-004 and DS-005, by the Navigator's word of 2026-12-05.
- **DS-005, updates:** the updater on Linux, which depends on the artifact.
- **Still open by the Navigator's choice:** Wayland, ARM64, voice, the status of a first release, and where to describe it.

**What stays open from DS-002 and DS-003.** The Node hash was checked against the downloaded bytes and not by PGP signature. The "normal" given for the main screen, the turn and the four themes in DS-002 carries no per-item detail. The window's place, and not only its size, after a restart was not said. Nothing is pushed: the merge into `main` is local, and the push stays the Navigator's word.

[< Story](index.md)

# Plan - CV-016.DS-003 A Shell That Behaves on Linux

**Status:** approved by the Navigator on 2026-12-06, as written: the order TS-1, TS-2, US-1 to US-4, the paste of a copied file measured before it is decided, and the branch re-cut from `main`. The refinement stream [RS030](../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/index.md) was opened the same day with one CR per story (CR335 to CR340).

## Pull

DS-002 closed with the app running from source on the bench: a Mirror, a provider, a turn and the four themes. What it
left for this story is what only a person using the window can feel, and two things the code already says. The Navigator
chose on 2026-12-05 that closing the window on Linux **quits** (as on Windows), and the Rust test that pins the opposite
is still there. And `cargo test` has one failure on the bench that is the suite's, not the app's.

## Prepare

**What was read in the code on 2026-12-06, so the plan does not guess.**

| Fact | Where |
|------|-------|
| Closing the window quits only on Windows; the test asserts `close_quits_app("linux")` is false | `src-tauri/src/main.rs:6613`, test at `:11640` area (`closing_the_window_quits_only_where_a_hidden_window_cannot_be_found_again`) |
| The window reads the answer through `desktop_close_quits_app`, and when it is true the close asks to confirm before ending local agent work | `src/app/desktopQuitStorage.ts:22`, `src/app/App.tsx:3277` to `3296` |
| macOS keeps the app alive on close and reopens it from the Dock (`RunEvent::Reopen`, macOS only); Linux has no such way back, which is why a hidden window would be lost | `main.rs:11587` |
| Opening a link, a file and revealing a path already have `xdg-open` branches for Linux, and a test pins the program names | `main.rs:11147` to `11245`, test near `:16599` |
| The one `cargo test` failure on the bench is `/Volumes`: the refusal of a volume or system folder is tested with a path that exists only on macOS (`normal_components(folder) < 3` is the rule; the fixture does not exist, so the answer is "does not exist") | `src-tauri/src/journey_deletion.rs:346` |
| The app data root on Linux is `$XDG_DATA_HOME/<id>` else `~/.local/share/<id>`, already coded and seen working in DS-002 | `platform.rs:30` to `55` |
| Files copied in the file manager are read from the clipboard only on Windows (`CF_HDROP`); elsewhere a paste of a copied file attaches nothing, the paste is left as it was | `src-tauri/src/clipboard_files.rs` |
| The OpenRouter key is kept in an owner-only file; the macOS Keychain is only for what is carried over, so Linux needs nothing | `openrouter_key.rs:20` to `45` |

**What this plan does not decide:** the artifact and its CI (DS-004), the updater (DS-005), Wayland, ARM64 and voice.

## The Decisions

### 1. Closing the window on Linux quits

**Recommendation: `close_quits_app` is true for `linux` as for `windows`, and the confirm-before-ending-agent-work
path the window already has serves it.** It is the Navigator's choice of 2026-12-05; the plan only follows it. Test first:
the existing test flips and fails. No tray, no hidden window: nothing on Linux gets the app back once hidden.

### 2. The `/Volumes` test

**Recommendation: fix the fixture, not the rule.** The test wants "a path of fewer than three components is a volume
or system folder" and uses a path that exists on one system. It uses a short path that exists on all of them (`/usr`
is two components and is a folder on macOS and Linux), plus the macOS `/Volumes` case only where it exists. The rule
in `project_folder_refusal` does not change.

### 3. Pasting a copied file on Linux

**Recommendation: measure first, decide after.** A file copied in the file manager is not on the Linux clipboard as
`CF_HDROP`: file managers write `text/uri-list` or `x-special/gnome-copied-files`. Reading them is new code (and
needs the clipboard on both X11 and Wayland). The plan does not build it before the bench shows how a paste behaves
today. The bar of basic use asks to attach an image and a file; dragging and the file chooser are the first routes, and
this one is a candidate story only if the others do not carry the bar.

## Stories

| Story | Type | Outcome | Needs |
|-------|------|---------|-------|
| TS-1 Closing the window quits on Linux | Technical | `close_quits_app("linux")` is true; the test that said otherwise now says this, and a window on Linux closed with an agent turn running asks before ending it | none |
| TS-2 The folder refusal is tested with a path that exists everywhere | Technical | `journey_deletion.rs` passes on Linux, and on the Mac, without changing `project_folder_refusal` | none |
| US-1 Close the window and the app ends | User | On the bench, closing the window ends the process (no `nautilus` left in `ps`), and with a turn running it asks first | TS-1 |
| US-2 Links and files open from the app | User | A link in the chat opens the browser, a file of the Journey opens, "Show in folder" shows it, and "Create it in another folder" opens the file chooser, all from a normal session (not `env -i`) | DS-002 |
| US-3 Attach an image and a file | User | A file dragged in, one chosen with the button and an image pasted attach to the Composer; what a paste of a copied file does today is written down | DS-002 |
| US-4 Come back to my work | User | After closing and starting again the Journey and its conversation are there; the agentic field of the Journey, the canvas and a second Journey read as on the Mac | US-1 |

## Order

TS-1, TS-2, US-1, US-2, US-3, US-4. TS-1 and TS-2 run on the Mac and in `cargo test` on the bench; each user story
is a bench run with the expectations written before it, as in DS-002. One CR per story, in a new stream (RS030, the
next free number after the fetch and the listing of the refinement directory), on the branch `cv-016-nautilus-on-linux`
re-cut from `main` now that DS-002 is merged there.

## What the Bench Has to Prove

- **P1** Closing the window ends the process, and a turn in progress asks before ending.
- **P2** `cargo test` on the bench passes (the 676 and the 1 that was `/Volumes`).
- **P3** A link, a file and "Show in folder" work from a normal session, and what the app needs from the desktop's
  environment is written down (the cause of the DS-002 dialog was the bench's `env -i`, not the app).
- **P4** A dragged file, a chosen file and a pasted image attach; the behaviour of a pasted copied file is known.
- **P5** A restart finds the Journey and its conversation again.
- **P6** The things DS-002 did not separate (the bold link's click, the image attachment) are each confirmed or refuted
  in their own step, not as "normal".

## Risks

- A Wayland session could draw or behave differently from the Xfce X11 session of the bench; it stays outside this
  story, as the Navigator kept it open.
- The file chooser and drag and drop go through the platform's portals; if they need `xdg-desktop-portal` the bench's
  Mint may not have it. A failure there is a finding with an owner, not a fix inside the measuring story.
- The merge of DS-002 means the VM clone, cut from the old branch, must take the new `main`: the patches for DS-003
  are cut against the merged `main`, and the clone is fast-forwarded by a patch of the merge's own diff, not a push.

## Not Done

Nothing was built when the plan was approved.

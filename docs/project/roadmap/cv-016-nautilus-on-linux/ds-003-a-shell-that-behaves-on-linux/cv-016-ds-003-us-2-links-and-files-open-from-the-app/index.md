[< Parent](../index.md)

# CV-016.DS-003.US-2 - Links and Files Open from the App

**Status:** 🔵 In progress. Expectations written, the bench run is next. Opened by [CR338](../../../../refinement/rs030-nautilus-on-linux-the-shell/cr338-links-and-files-open-from-the-app-on-linux.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want a link, a file and a folder to open from the app on Linux,
So that the Journey's work does not stop at the window's edge.

## Outcome

A link in the chat opens the browser, a file of the Journey opens, "Show in folder" shows it, and "Create it in another folder" opens a file chooser, all from a normal session.

## Acceptance Behavior

```text
Given the dev app started from a normal session
When the Navigator clicks a link in a reply, opens a file, shows it in its folder and chooses another folder
Then the browser, the file's program, the file manager and the chooser each open
```

## Tests First

- There is no automated test where the code cannot say so; the program names for Linux are already pinned (`main.rs:16599`).

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Opening a link, a file and a folder go through `xdg-open`, already coded for Linux; they work in a real session. In DS-002 the dialog "Failed to execute default Web Browser" was the bench's `env -i`, not the app.
- What may fail: the file chooser, which may need `xdg-desktop-portal` that the Mint of the bench may not have.
- The bold link's click is its own step this time, not "normal".

## Out Of Scope

- A file chooser that needs a portal not installed: written as a finding with its owner.

## Validation

The Navigator's observation, step by step, with each step confirmed or refuted on its own.

## Expectations Written Before the Run (2026-12-06)

**What the code says, read on 2026-12-06.** A link in a reply (`LinkifiedText`) calls `open_external_url`, which accepts only `http` and `https` and runs `xdg-open`. A path in a reply calls `open_local_reference`, which resolves an existing file and runs `xdg-open` on it. "Open folder", "Open file" and "Open containing folder" in the Journey's documentation browser go the same way; on Linux "Open containing folder" opens the folder and **does not select the file** (`native_reveal_command`, the `linux` branch), where macOS and Windows select it. The folder chooser is `rfd` 0.15 with its default features, which on Linux is the desktop portal (`xdg-desktop-portal` and a backend such as the GTK one); with no portal it answers "nothing chosen", which looks like a cancel.

**The bench.** The dev app runs from a normal session with the short command of the setup guide (`REAL_HOME`), which keeps the desktop's variables. The Mirror and Journey of the earlier stories are there.

| # | Step | Expected |
|---|------|----------|
| L1 | Ask the agent: "Reply with exactly this, and nothing else: **[Nautilus](https://example.com)** and https://example.org". Click the bold link | The browser opens `example.com`; the app stays as it was. This is the bold link's click that DS-002 did not separate |
| L2 | Click the plain link `https://example.org` | The browser opens it |
| L3 | Ask the agent to create `ola.md` in the Journey's folder and to reply with its full path. Click the path | The file opens in the default program for `.md` (a text editor); if the Mint has none for it, the dialog the desktop shows is recorded, and it is not the app's |
| L4 | In the Journey's documentation browser, select a file and press **Open file** | The same as L3 |
| L5 | With a file selected, press **Open containing folder** | The file manager (Thunar) opens on the file's folder; **the file is not selected**. That is the known difference from macOS and Windows, recorded and not counted as a failure |
| L6 | Select a folder and press **Open folder** | The file manager opens on it |
| L7 | In the Journey's admin dialog, beside "Full path to project folder", press **Choose…** | A folder chooser titled "Choose Journey project directory" opens; choosing a folder fills the field. **If nothing opens**, the portal is missing: it is a finding (owner: the desktop's packages and, if the app is to need them, DS-004's list), not a fix here |
| L8 | A `javascript:` or `file:` link in a reply (ask the agent to write `[x](file:///etc/hosts)`) | Nothing opens: the app refuses anything but `http` and `https` |
| L9 | Optional: start a second instance on a throwaway `HOME` (`HOME=$(mktemp -d)` in the short command) and press **Create it in another folder…** on the first-run screen | The same chooser as L7 |

For each step the Navigator says what happened, in a word or with the dialog's text; "normal" is not enough here, because DS-002 showed that a blanket word hides what P13 asked.

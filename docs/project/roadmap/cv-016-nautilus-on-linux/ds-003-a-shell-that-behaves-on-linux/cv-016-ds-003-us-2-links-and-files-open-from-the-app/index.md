[< Parent](../index.md)

# CV-016.DS-003.US-2 - Links and Files Open from the App

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06. Opened by [CR338](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr338-links-and-files-open-from-the-app-on-linux.md) on 2026-12-06.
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

## Record: the first bench run, 2026-12-06

The Navigator ran the steps in the app started with the short command. Reported, in these words: "L1 -> ok. L2 -> ok. L3 -> o agente respondeu "/home/<user>/bench-home/Mirror Journeys/teste-do-app-no-linux/ola.md" mas nao veio clicavel. L4 -> ok. L5 -> ok. L6 -> ok. L7 -> ok. L8 -> nao entendi o que pedir. L9 -> me passe o comando certinho pra eu simular."

| # | Result | Note |
|---|--------|------|
| L1 | **Confirmed**, on his word | The bold link opens the browser: the step DS-002 did not separate |
| L2 | **Confirmed**, on his word | |
| L3 | **Refuted as written, with a cause read in the code** | The path was not clickable. It is not a Linux failure; see below. The click on a path, and the program a `.md` opens with, were therefore not tried |
| L4 | **Confirmed**, on his word | "Open file" in the documentation browser |
| L5 | **Confirmed**, on his word | "Open containing folder" opens the file manager; whether the file was selected was not said, and the prediction is that it is not |
| L6 | **Confirmed**, on his word | "Open folder" |
| L7 | **Confirmed**, on his word | The folder chooser opened, so the desktop portal is there |
| L8 | **Not run** | The Navigator did not know what to ask the agent; the exact text is given in the next step |
| L9 | **Not run** | He asked for the exact command |

**L3's cause, read in `src/app/LinkifiedText.tsx` on 2026-12-06.** A path written bare in a reply is found by `linkPattern`, whose absolute-path branch, `\/[\w .@~+-][^\s<>()]*`, stops at the first whitespace. The Journey's folder is `Mirror Journeys/...`, with a space, so the match was `/home/<user>/bench-home/Mirror`, which is not a file, and nothing became a link. The same path inside backticks is kept whole (`wholePathCandidate`: "the backticks bound it, so spaces and any extension are kept"), and a Markdown link whose destination is such a path is handled by `MarkdownLink`. The rule is the same on macOS and Windows, where homes and Journey folders also have spaces, so this is a gap of the chat's path detection and not of the Linux shell. **Owner: not DS-003.** It is a candidate small CR (a bare path with spaces); it is not opened without the Navigator's word. The click on a path is still to be seen on the bench, with the path in backticks (L3b below).

**Still to run on the bench:**

- **L3b.** Ask the agent to reply with the path of `ola.md` inside backticks, and click it: the file opens in the default program, or the desktop shows its own dialog (to be recorded).
- **L8.** Ask the agent: "Reply with exactly this Markdown, nothing else: [x](file:///etc/hosts) and [y](javascript:alert(1))". Expected: both stay as text (the label followed by its destination); nothing opens.
- **L9.** The first-run screen on a throwaway `HOME`, and its "Create it in another folder…" button.

## Record: the rest of the run, 2026-12-06

Reported, in these words: "L3b -> ok. L8 -> ok. L9 -> ok", and "Abra a CR do L3 na RS de improvements".

| # | Result |
|---|--------|
| L3b | **Confirmed**, on his word: with the path in backticks the file was clickable and opened |
| L8 | **Confirmed**, on his word: the `file:` and `javascript:` links did not open anything |
| L9 | **Confirmed**, on his word: on a throwaway `HOME`, "Create it in another folder…" opened the chooser |

The step L3's finding, a bare path with a space that does not link, is [CR344](../../../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr344-make-a-bare-path-with-a-space-in-it-a-link.md) in RS016, opened by the Navigator, because it is the same on every system and is not Linux's. The program that opened the `.md` file at L3b was not said.

**Every step of the story's plan has now been run on the bench.** Validated by the Navigator on 2026-12-06 ("Valido a CR338: feche-a como done, e feche a US-2"). L3's finding stays with CR344, captured.

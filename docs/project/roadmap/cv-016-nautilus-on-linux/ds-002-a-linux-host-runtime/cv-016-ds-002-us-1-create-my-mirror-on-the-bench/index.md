[< Parent](../index.md)

# CV-016.DS-002.US-1 - Create My Mirror on the Bench

**Status:** 🔵 In progress
**Type:** User Story

---

## User Story

As the Navigator,
I want to create my Mirror in the Mint window and open it, with its sidebar, its Journey tree and its composer,
So that I see what the first-run assistant does on Linux and what the screens behind a home look like.

## Outcome

On the bench, `Create my Mirror` makes a home, and the app opens on its main screen. The screens DS-001.TS-4 could not reach are looked at: the four themes, the composer, a Markdown message with a link in bold and an attached image.

## Acceptance Behavior

```text
Given TS-1 to TS-4 on the bench and the dev app started
When the Navigator fills the first-run form and creates the Mirror
Then a home exists under `~/Mirror Homes/`, the sidebar, the tree and the composer are visible,
  and what looks wrong is written here as the Navigator says it
```

## Tests First

- There is no automated test: the story is the Navigator's look, and what it reaches is the evidence of TS-1 to TS-4.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Creating the home works, since the host is the same code that makes homes on macOS and Windows.
- The themes and the composer look as on the Mac, which DS-001.TS-4 predicted for the engine and could only check on the first-run screen.
- Where it may fail, owned by DS-003: a file chooser for "another folder" or for an attachment (it depends on a desktop portal), pasting an image from the clipboard, and opening a link or revealing a file.

## Out Of Scope

- Using the app for real work; sending a turn (US-2).

## Validation

The Navigator's own look, and the list they dictate.

## Expectations Written Before the Run (2026-12-05)

**A change to the story, found by reading the code.** The setup gate runs in this order: create the home, install Pi, connect a model provider (`Continue` only once one is connected), an optional OpenRouter key, and then the main screen (`src/app/App.tsx:7228` to `7290`, `ProviderConnectStep.tsx:132`). The sidebar, the tree and the composer are therefore not reachable here without a connected provider, which is US-2. This story now covers the first run **up to the provider step**; the look at the main screen, and at the surfaces DS-001.TS-4 could not reach, moves to US-2.

Bench: the clone of the Nautilus repository on the `Linux` VM with the three patches of TS-1 to TS-4 applied and the runtime materialized in `.mirror-host/runtime/linux-x64`. The dev app runs with its own `HOME` (`~/bench-home`), so the home it makes is the bench's and survives to US-2.

| # | Step | Expected |
|---|------|----------|
| P6 | `Create my Mirror` | It no longer stops on "No Mirror host runtime is pinned". It makes a home under `~/bench-home/Mirror Homes/<name>` and moves on to the next step |
| P6b | The Pi install step | It shows a way to install Pi; installing downloads Pi from the npm registry through the host, with its own Node, and ends with Pi's version check passing |
| P6c | The provider step | The setup stops at `Connect a model provider`, listing the providers; nothing is connected in this story |
| P7 | Where Linux may fail | The file chooser behind `Create it in another folder...` (it needs a desktop portal), and any link that opens the browser; if one fails, it is DS-003's |
| P8 | The look | The same as in DS-001.TS-4: fonts, colours, layout and fields as on the Mac |

The Navigator's words about the screens are written below as they are said.

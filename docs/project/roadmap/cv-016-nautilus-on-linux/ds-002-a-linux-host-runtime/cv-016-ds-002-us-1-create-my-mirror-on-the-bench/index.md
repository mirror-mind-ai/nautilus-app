[< Parent](../index.md)

# CV-016.DS-002.US-1 - Create My Mirror on the Bench

**Status:** 🟡 Candidate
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

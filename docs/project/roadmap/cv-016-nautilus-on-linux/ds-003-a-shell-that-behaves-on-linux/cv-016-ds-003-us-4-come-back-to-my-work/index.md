[< Parent](../index.md)

# CV-016.DS-003.US-4 - Come Back to My Work

**Status:** ✅ Done. Validated by the Navigator on 2026-12-06. Opened by [CR340](../../../../refinement/rs030-nautilus-on-linux-fixes-and-improvements/cr340-come-back-to-my-work-on-linux.md) on 2026-12-06.
**Type:** User Story

---

## User Story

As the Navigator,
I want the Journey and its conversation to be there when I start the app again,
So that I can work on Linux as I do on the Mac.

## Outcome

After closing and starting the app again the Journey and its conversation are there, and the agentic field, the canvas and a second Journey read as on the Mac.

## Acceptance Behavior

```text
Given a Journey with a conversation and the app closed (US-1)
When the Navigator starts the app again
Then the Journey, its conversation and its agentic field are there,
  and a second Journey with a folder, a canvas and a turn works too
```

## Tests First

- There is no automated test: it is the Navigator's observation.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- The conversation and the home live under `~/bench-home/` and are read again; nothing about them is platform-specific.
- The agentic field and the canvas read files of the Journey folder; what may differ is only how a path is shown.

## Out Of Scope

- Self update and the bundle (DS-004, DS-005).

## Validation

The Navigator's observation, step by step.

## Expectations Written Before the Run (2026-12-06)

**What the code and the earlier CRs say, so the steps ask what is known.**

- The window's size and place are kept at quit (`flush_window_geometry` in the exit path, `apply_startup_window_geometry` at start, CR101). On a Linux window manager the position may be adjusted by the manager; the size is the surer part.
- The Composer's unsent draft is flushed when the app is closed by the window or Quit (CR085, the close path) and read back at start.
- Where the person was in each Journey (the tree's open folders, the selected file, the preview, the tab) is kept per Journey and across a restart (CR320).
- The Journey's conversation is read from the Mirror home, not from the window: it is there after any exit.
- The agent's own session is resumed by the host, so a third turn after a restart can refer to the first.
- The canvas of a Journey is a `canvas.md` in the Journey's folder, drawn by the app from the file (`read_journey_canvas`).

**The bench.** The dev app from the short command of the setup guide, the Journey of the earlier stories ("teste-do-app-no-linux") with its conversation, its `ola.md` and its attachments.

| # | Step | Expected |
|---|------|----------|
| V1 | Before closing: in the Journey, select a file in the field's tree (open a folder, select `ola.md`), write an unsent sentence in the Composer, and resize or move the window | Nothing is sent; the state is as set |
| V2 | Close the window and start the app again with the short command | The app opens on the Mirror and the same Journey |
| V3 | Look at what came back: the conversation, the draft, the tree, the file, the window | The whole conversation is there in order; the draft is in the Composer; the tree shows the same file selected (CR320); the window has its size (and probably its place) |
| V4 | Send a message: "What did I ask in my first message of this conversation?" | The agent answers it correctly: the session was resumed, not started over |
| V5 | Ask the agent to make `canvas.md` in the Journey's folder: a short table of two rows. Open the Journey's canvas in the app | The canvas shows the table; changing the file and asking for a redraw changes what is shown. Say what the canvas control is called where you find it |
| V6 | Create a second Journey with its own folder (**Choose…** in the admin dialog) and send it a turn | It has its own conversation and tree; going back to the first shows the first's conversation and the file selected before, not the second's |
| V7 | Close and start again with the second Journey selected | The app returns to the second; switching to the first still shows its place |
| V8 | Optional, a hard exit: with a draft written, run `pkill -9 -f mirror-desktop` in a terminal, then start the app again | The Journeys and their conversations are intact, with no repair message; the unsent draft may be lost (it is flushed on a normal close). Say what the app showed |

For each step the Navigator says what happened, in a word where it is as expected and in his own words where it is not. A step that is as expected on macOS and differs here is a finding with an owner.

## Record: the bench run, 2026-12-06

Reported, in these words: "V1, V2, V3, V4, V5, V6, V7, V8 -> ok".

| # | Result |
|---|--------|
| V1 | **Confirmed**, on his word |
| V2 | **Confirmed**: the app returned on the Mirror and the same Journey |
| V3 | **Confirmed**: the conversation, the draft, the tree and the window came back; he did not say whether the window's place, and not only its size, was kept |
| V4 | **Confirmed**: the agent answered about the first message, so the session was resumed |
| V5 | **Confirmed**: the canvas showed the file; the name of the control was not given |
| V6 | **Confirmed**: a second Journey with its own folder and conversation, and the first one's place was kept |
| V7 | **Confirmed**: the app returned to the second Journey |
| V8 | **Confirmed**: after a hard exit the Journeys and conversations were intact; what the app showed, and whether the unsent draft was lost, were not said |

All eight on one word each, as the story allowed for steps that go as expected. Nothing differed from macOS, so there is no finding. **No code changed in this story.** Validated by the Navigator on 2026-12-06 ("Valido a CR340: feche-a e a US-4").

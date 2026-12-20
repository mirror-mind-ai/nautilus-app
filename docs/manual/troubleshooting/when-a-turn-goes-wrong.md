---
covers:
  - src/app/LiveRuntimeActivity.tsx
  - src/app/JourneyThreadState.tsx
  - src/domain/sendAdmissionGate.ts
  - src-tauri/src/main.rs
  - docs/project/refinement/rs025-legible-endings-for-a-turn-that-ends-badly/index.md
  - docs/releases/v0.4.0-alpha.30.md
  - docs/releases/v0.4.0-alpha.32.md
  - docs/releases/v0.4.0-alpha.34.md
  - docs/releases/v0.4.0-alpha.35.md
  - docs/releases/v0.4.0-alpha.38.md
---

<!-- Claims that rest on a document alone: the criterion for a turn that ends badly is RS025's, a rule of the project's workbench
     and not a behaviour a script checks; that alpha.29 showed the unloaded Journey is from CR307's report (a production
     session of 268,933,805 bytes), and how early the bound existed was not read; that the double Enter is stopped was proven by
     tests on `createSendAdmissionGate` and its wiring and by the Navigator's use, not driven in a running app by the author;
     which alpha fixed each empty-box path is from the release notes. The 256 MiB bound is read in
     `PI_TRANSCRIPT_WINDOW_BOUND` in `src-tauri/src/main.rs`. -->

# When a Turn Goes Wrong

## The reasoning says it was truncated. Did the model stop thinking?

No. Since alpha.35 the app says what it kept of a thought it cut: "This thought is longer than the app keeps, so only its beginning is kept." means the app shows only the start of that long thought, and "This turn's thinking already filled what the app keeps, so the rest was not kept." means the turn had used up everything the app keeps of its thinking. The model's own thinking was not
limited: only what the app keeps and shows of it. The size in the thought's header counts characters.

## A Journey says its conversation could not be loaded, with a `runtime_read_failed` reason. What happened?

The screen reads "This Journey conversation could not be loaded", with an availability reason of `runtime_read_failed` and, in
brackets, what failed. When that is "exceeds its inspection bound", the Journey's Pi session had grown past 256 MiB. It was seen
in alpha.29, on a conversation of about 269 MB, and nothing in the file was broken. Since alpha.30 the app reads such a session in
two passes and holds only the current chapter in full, so the bound applies to that chapter and no longer to the whole file: that
Journey opens on a small part of its file. If the Journey does not open on alpha.30 or later, update first, and report it if it
still does not open. Another reason in the brackets is another cause, and this page does not cover it.

## A turn ended and I saw no answer or no reason. Is there a rule?

Yes, a rule the project holds itself to: every way a turn can end abnormally either names itself to you or offers an exit that is
not force-quitting the app. A silent ending, a turn that ends and leaves you in front of a screen that knows something and says nothing, is a bug, not
something to wait out. Report it at <https://github.com/mirror-mind-ai/nautilus-app/issues>, with what you were doing and
which version you run.

## I pressed Enter twice and the message was sent twice. Why not?

Since alpha.32 it is not sent twice. A send now takes a gate, and one Enter is admitted per send until its run is reserved, so a
second Enter in that short window does nothing. Before alpha.32, two quick Enters started the message twice and the second start
failed.

## A code box appears empty in an answer. Is that a bug?

It was, through four paths, each fixed in the version named:

- **alpha.32:** a block the agent returned inside a code fence left the fence behind as an empty box; the fence now goes with the
  block when the block was all it held.
- **alpha.34:** the blocks in the live comments of a run are taken out before the comment is drawn.
- **alpha.34:** a mode banner is taken out with the code fence it came in.
- **alpha.38:** no empty code box is left where a block was.

An empty box on an older version than these is expected. One on alpha.38 or later is worth reporting at
<https://github.com/mirror-mind-ai/nautilus-app/issues>.

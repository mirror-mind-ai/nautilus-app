[< CV-021](../index.md)

# CV-021.DS-007 - Cancel the Turn

**Status:** 🔄 Opened 2027-01-01, after DS-006 was closed and merged (`a9a4abfc`). The design below was accepted by the Navigator the same day, with choices a, b and c as recommended ("Aceito o desenho da DS-007 com as escolhas a, b e c como você recomendou. Registre a DS-007 (com o canvas) e construa com TDD."). Built in slices on `cv-021-mirror-pocket`; it waits for the Navigator's validation on the phone (below).

## Outcome

A phone allowed to write stops the turn that runs in the subject it follows, a turn it sent or one started in the window, with **Stop** in place of **Send** while the turn runs. The stop goes through the same native path as the window's stop, which records the interrupted state and ends the turn for the window and for every phone following it.

## What the reading showed (2027-01-01)

- **The window's stop is one native command.** `cancelActiveRun` (`src/app/App.tsx`) calls `cancel_pi_invocation(journeyId, runId)` and then marks its own run cancelled. The command finds the run in the process registry by the pair (subject key, `runId`), records the cancellation intent in the turn journal (`request_cancellation_journal`), asks the registry (`request_cancel`, which answers `AlreadyRequested` to a second ask and refuses a run that is finishing or ended), kills the Pi child and emits `Cancelled`.
- **Everything after comes from the event.** The window maps `Cancelled` to a `cancelled` stream event, and its reducer cancels the run (`reduceAgentRunFromStreamEvent`) and adds the warning; DS-006's relay turns the same event into `turn_cancelled` for the phones. So the window's own mark after the command repeats what the event already does.
- **The subject key is the registry's journey id.** The Door's key for a subject (the Journey id, or the persona's key from `conversation_subject.rs`) is the `journey_id` a turn of that subject is started with, so a run can be looked up only inside the subject the route names.

## Design accepted (the Navigator, 2027-01-01)

- **Stop in place of Send**, only while a turn runs in the subject, for any turn of it (the `runId` arrives with `turn_started` and in the snapshot).
- **Only a device allowed to write.** A read-only phone does not see Stop; the Door answers `403 read_only`.
- **`POST /pocket/api/v1/subjects/{kind}/{id}/turns/{runId}/cancel`**, answering `202 { runId, state: "cancelling" }`. The end itself comes on the stream as `turn_cancelled`.
- **A repeated stop is harmless** (`AlreadyRequested` answers `202` again). A run that already ended, or that the subject does not hold, is `409 turn_ended`, and the phone says the turn had already ended, with no error.
- **Choice a.** The text already shown stays on the phone, marked as interrupted, until the Conversation read again says what was kept.
- **Choice b.** No confirmation dialog. This replaces the confirmation the placeholder of this story asked for.
- **Choice c.** Only the running turn of the subject: no queue, no "stop everything", and not a Journey's child conversation.

**Changed by the reading, the Navigator's to confirm.** The accepted design relayed the stop to the window, as the sends of DS-005 are, with a "waiting for the window" state if the window did not take it. The reading showed the window adds nothing to the native command (above), so the Door calls that command's own function, `cancel_run`, which the window's command now calls too. It is the same path, one rule in one place, and a stop works even when the window is stopped, since it kills the Pi child from the app's native side. The window catches up with the turn's end from the event, as it does with any turn that ended while it was hidden. The rule "writes are relayed to the window" (DS-001) exists because a send needs the window's admission context; a stop needs none. There is no "waiting for the window" state.

## The open question: is stopping safe at any point of a turn?

The placeholder asked this before the build. The answer, in writing: **stopping from the phone is exactly as safe as stopping in the window, no more and no less.** `cancel_run` kills the Pi child with `Child::kill`, which is `SIGKILL` on macOS: Pi gets no chance to finish what it does. A file the agent was writing at that instant may be left half written, and a command it started may be left half done. This is true of the window's Stop today and is not changed here. What the phone adds is distance: the person may not see what the agent was changing. So the phone's interrupted turn carries a fixed line, "The agent was stopped. Check what it was changing on the computer." Whether Pi's own file tools write atomically was not read; that would only narrow the risk, not remove it, as commands stay. The Navigator accepted the design with this risk stated.

## Slices

1. **Rust:** `cancel_run` extracted from `cancel_pi_invocation` with its answers (`Requested`, `AlreadyRequested`, `NotRunning`), the window's command through it with the same messages as before, and the Door's route with its refusals.
2. **The phone:** the request and its answers, Stop in place of Send while a turn runs, the interrupted state with its line, the manual, and the validation script.

## Acceptance

- A stop from the phone reaches the same native path as the window's stop: the journal records the cancellation intent and the turn ends as cancelled in the window and on every phone following it.
- Stopping a turn that already ended shows a short message and no error.
- Only a write device stops; a read-only device gets 403 and does not see Stop.
- The phone keeps the text already shown, marked as interrupted, with the line about checking the computer.
- The open question is answered in writing before the build (above).

## Tests

Rust tests for `202`, `202` again, `409 turn_ended`, `403 read_only`, `404 unknown_subject`, `400` for a malformed run id and `503` when the registry cannot be read, in `pocket_door.rs`; a structure test that the window's command and the Door both go through `cancel_run` (`main.rs`). Vitest for the request, the button and the interrupted state.

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: Stop on the phone, who sees it and what it leaves. Nothing new in the desktop app beyond the existing Stop.

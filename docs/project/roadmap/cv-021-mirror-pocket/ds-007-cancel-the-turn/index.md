[< CV-021](../index.md)

# CV-021.DS-007 - Cancel the Turn

**Status:** ✅ Done 2027-01-01. The Navigator validated it on the phone and said "Resultado aprovado. Feche a DS-007." Opened 2027-01-01, after DS-006 was closed and merged (`a9a4abfc`). The design below was accepted by the Navigator the same day, with choices a, b and c as recommended ("Aceito o desenho da DS-007 com as escolhas a, b e c como você recomendou. Registre a DS-007 (com o canvas) e construa com TDD."). Built in two slices the same day on `cv-021-mirror-pocket` (`01a1781b`, `ef9da1dc`, `6a43e720`) and validated on the phone.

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

1. **Rust.** **Built 2027-01-01** (`ef9da1dc`): the window's command is split into the rule, `stop_run` (`main.rs`), and its guard. Every async command must take the command guard on its first line, so the window's `cancel_pi_invocation` takes it and calls `stop_run`, and `cancel_run` takes it and calls `stop_run` for the Door. `RunStop` answers `Requested`, `AlreadyRequested` or `NotRunning` with the window's own words, so the window's command says what it said before. The Door's route is `STOP_ROUTE` in `pocket_door.rs`, with `StopSource` in `Sending`.
2. **The phone.** **Built 2027-01-01:** `src/pocket/stopping.ts` (the request, who is offered Stop, the stopped turn), Stop in place of Send and the stopped turn in `ConversationScreen.tsx`, the wiring in `main.tsx`, and the device's permission in the Conversation's reading (`pocket_door.rs`, `conversation.ts`).

### Choices made while building slice 2 (the Navigator's to confirm)

- **How the phone knows it may write.** "A read-only phone does not see Stop" needed the phone to know its permission, which it did not: Send shows to every phone and a read-only one is refused when it sends. The Conversation's reading now says `permission`, `read` or `write`, and the phone reads it again with every reading of the end, so a permission changed in Settings reaches it at the next reading. Send is left as it was.
- **Stop needs the stream.** Stop shows only while the stream says a turn runs, since it must name the run. A phone whose stream is down sees "A turn is running" from the Conversation's mark and no Stop until the stream is back.
- **The stopped turn on the screen (choice a).** The text written until the stop stays where the answer was being written, with the line "The agent was stopped. Check what it was changing on the computer." The Conversation read after the stop marks that turn "This turn did not finish.", as a killed turn has no final answer; while the stopped text is shown it stands in for that mark, so the turn shows once. It stays until another turn starts or the person sends, and a phone that connects again after a stop gets it back from the stream's snapshot. This applies to any stopped turn, the window's Stop included.
- **A stop already asked.** The button says **Stopping…** and cannot be pressed again until the stream says the turn ended. A turn that ended before the tap (`409 turn_ended`) says "The turn had already ended." in grey, not as an error, and reads the end again.

## Acceptance

- A stop from the phone reaches the same native path as the window's stop: the journal records the cancellation intent and the turn ends as cancelled in the window and on every phone following it.
- Stopping a turn that already ended shows a short message and no error.
- Only a write device stops; a read-only device gets 403 and does not see Stop.
- The phone keeps the text already shown, marked as interrupted, with the line about checking the computer.
- The open question is answered in writing before the build (above).

## Tests

Rust, `pocket_door.rs` (6): `202`, `202` again, `409 turn_ended`, `503 stop_unavailable`, `403 read_only`, `401`, `404 unknown_subject`, `400` for a malformed run id, the run looked up inside the route's subject, and the device's permission in the Conversation's reading. `main.rs` (1): a structure test that the window's command and the Door both go through `stop_run`, the guard taken once, the journal's intent and the `Cancelled` event. Six mutations, each broken by a test; one survived at first (the event's name was checked, not its emission) and the test was tightened. `stop_run` itself is not run by a test, as `cancel_pi_invocation` was not: it needs the app and a Pi child.

Vitest, `src/tests/cv021Ds007PocketStop.test.tsx` (15): the request and its answers, who is offered Stop, the permission kept across pages, the stopped turn from the event and from a snapshot, Stop in place of Send, **Stopping…**, the stopped text shown once, and the wiring. Nine mutations, each broken by a test.

The whole suite on the branch, 2027-01-01: Rust 1,010 passed with the development channel; without it 1,008 passed and 2 of `voice_transcription` failed, a different pair each run, which pass alone (17 of 17, twice) and are not touched here. Vitest 587 of 591 files, on a machine under heavy load (load average above 300): the 4 failing files (`cv010DevTsHome`, `linuxReleaseRoute`, `linuxUpdateRehearsal`, `privateAlphaPreflight`) failed on 5-second timeouts and pass alone. `tsc` is clean and the Pocket builds. The first full run also caught `Array.prototype.at`, which the WebKit of macOS 12 lacks (`legacyWebKitSource`); it was replaced.

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: Stop on the phone, who sees it and what it leaves. Nothing new in the desktop app beyond the existing Stop.

## Validation (the Navigator, on the phone)

Before starting: `pgrep -fl mirror-desktop` prints nothing, `tailscale serve status` shows no serve configuration, and the phone is paired (if not, Settings › Pocket › **Get a code**).

1. **Build and open the app on the test home.**
   ```
   cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
   ```
   Expected: the Pocket's build ends with `built in`; the window opens on the home `cv021-pocket`.
2. **Open the Door.** Settings › Pocket: turn on **Allow access from the phone**. In a terminal, in the foreground: `tailscale serve 47615`. On the phone, reload the Pocket's page. Expected: the terminal prints the address and keeps running; the phone shows the list.
3. **Let the phone write.** Settings › Pocket › **Paired devices**: **Allow writing…** on the phone, and confirm. Expected: the phone is listed as writing.
4. **Stop a turn sent from the phone.** On the phone, open **Meu Mirror** and send `Escreva vinte parágrafos curtos sobre o vento, numerados.` Expected: once the turn runs, **Stop** is where **Send** was. When a few paragraphs have appeared, tap **Stop**. Expected: **Stopping…**, then within a few seconds the text stops growing and stays, with "The agent was stopped. Check what it was changing on the computer." below it; "A turn is running on the computer." goes away and **Send** comes back. In the window, **Meu Mirror** shows the turn stopped, as when Stop is pressed there.
5. **Stop a turn started in the window.** In the window, on **Meu Mirror**, send `Conte de um a cem por extenso, um número por linha.` Expected: on the phone the numbers appear and **Stop** shows. Tap it. Expected: as in step 4, on the phone and in the window.
6. **Stop with the window minimized.** Minimize the window (Cmd+M). On the phone, send `Escreva vinte parágrafos curtos sobre rios, numerados.` and tap **Stop** once the text grows. Expected: the text stops within a few seconds, with the line, though the window is minimized. Bring the window back: the turn shows stopped.
7. **Send after a stop.** On the phone, send `Responda só: de novo`. Expected: the stopped text and its line go away, and the answer `de novo` comes, once.
8. **A read-only phone has no Stop.** Settings › Pocket › **Paired devices**: **Make read-only** on the phone. On the phone, go **Back** and open **Meu Mirror** again. In the window, send `Conte de um a cinquenta por extenso, um número por linha.` Expected: the phone shows the numbers growing and **Send**, never **Stop**. Allow writing again if you will keep testing.
9. **The Requests list.** Settings › Pocket › **Requests**. Expected: `POST /pocket/api/v1/subjects/journey/my-mirror/turns/agent-run-…/cancel` with `202`, three times, with the phone's name.
10. **Tear down.** Ctrl+C in the `tailscale serve` terminal, then `tailscale serve status`: no serve configuration. Turn the Door off and close the app: `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.

The story is **ready** if steps 4 to 9 pass. A stop that leaves the text growing, a turn that goes on in the window after the phone's Stop, or **Stop** on a read-only phone is a failure; note which. A turn that ended before the tap is not reproduced by hand (Stop goes away when the turn ends); the Door's and the phone's tests carry it.

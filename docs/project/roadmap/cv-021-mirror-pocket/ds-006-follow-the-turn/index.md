[< CV-021](../index.md)

# CV-021.DS-006 - Follow the Turn

**Status:** 🔄 Opened 2027-01-01, after DS-005 was closed and merged. The design below was accepted by the Navigator the same day, with choices a to e ("Aceito o desenho e as escolhas a, b, c, d, e. Registre na DS-006, corrigindo a decisão sobre turnos longos, e implemente em TDD."). Built in three slices.

## Outcome

`GET /pocket/api/v1/subjects/{kind}/{id}/events`, a server-sent event stream of the subject's turns: the text appears on the phone while a turn runs, for turns sent from the phone and for turns started in the window. Each event has an id; a client that drops resumes with `Last-Event-ID` and never sees text twice. The phone reads the stream with `fetch` and a stream reader, not `EventSource`, because `EventSource` cannot send the Authorization header.

## What the code says (read 2027-01-01)

- **The Door streams nothing today.** It answers requests; the phone of DS-005 asks every two seconds what became of its message.
- **The turn's text does not pass through the window.** Rust starts Pi and reads its output: every Pi line leaves through one function, `emit` (`src-tauri/src/main.rs`), as the event `nautilus-pi-process` with `journey_id` (the subject's key) and `run_id`. Turns started in the window and turns sent from the phone leave the same way, so both can be followed (the study's answer to question 4 holds).
- **Rust moves the journal itself** to `running` and to the durable end of the process (`transition_running_journal`, `adopt_terminal_journal`). The window acts only at the admission (DS-005, with the **waiting** state) and at the recording in the Mirror after the end (the phases Projected, OutboxEnqueued and Settled).
- Rust already reads Pi's JSON lines for its own needs (`observe_pi_rpc_line`).

## Decision on long turns (the Navigator, 2026-12-31; corrected 2027-01-01)

The study measured turns of five minutes with the window hidden, minimized and the screen off, and they settled. Whether a longer turn is suspended is not measured and will not be: macOS can change the rule, so the Pocket assumes the window may stop and defends against it.

**Corrected 2027-01-01 (choice d).** The first form of this decision supposed the turn's text passed through the window and asked for a heartbeat saying when the window last reported. The reading above shows it does not: a window that stops in the middle of a turn does not stop the text. So:

- **The sign of life is the Door's, not the window's.** The stream sends a comment every 15 seconds; a phone that hears nothing for 45 seconds treats the connection as dropped and connects again, and does so also when it is seen again (iOS stops a `fetch` in the background).
- **Waiting for the computer's window** stays where DS-005 put it: before the turn starts, when only the window can admit it. After the end, the phone says the turn ended; the recording in the Mirror is the window's work and the phone does not wait for it.
- **Resuming is the recovery**, as required: events continue from the last id without duplicating text.
- **`backgroundThrottling` is the lever**, as in DS-005: not turned on now, and decided with the Navigator only if a stall is seen in use.

## Choices (accepted 2027-01-01)

- **(a) Rust reads the minimum.** The relay takes from Pi's lines only the text of the answer (`text_delta`, and where an agent message starts and ends) and nothing else: no tools, arguments, command output, reasoning or stderr. This departs from the study, which recommended relaying raw lines and reading them on the phone with the window's mapping: raw lines would send paths, commands and file contents to the phone, and filtering them needs reading the JSON anyway. The cases live in a JSON table tested in Rust.
- **(b) `turn_settled` when Pi ends durably**, not when the Mirror records. At that point the answer is in the Pi session, which is what DS-004 reads; waiting for the Mirror would tie the phone to the window for nothing on its screen.
- **(c) Live, only the agent's current message.** Its text is replaced when the next agent message starts, to match DS-004, which shows only the final answer. No actions, no reasoning.
- **(d) The sign of life is the Door's**, as above.
- **(e) Closing the Door ends every stream at once.** A device revoked or expired loses its stream at the next event or sign of life, within 15 seconds.

## Design

**The relay.** A new module, `pocket_relay.rs`. `emit` hands it a copy of each event, besides the window's event; it records only while the Door is open. Per subject it keeps the events of the current turn and of the last one that ended, with a limit on size. Each event has an id `<Door epoch>-<sequence>`; the epoch is the instant the Door opened.

**The route.** `GET /pocket/api/v1/subjects/{kind}/{id}/events` as server-sent events, behind the same access checks as the other routes. Read permission is enough: following is reading. An unknown subject is `404 unknown_subject`.

**The events.**

| Event | When |
|---|---|
| `turn_started { runId }` | Pi starts |
| `text_delta { runId, part, text }` | text of the answer arrives; `part` changes when another agent message starts |
| `turn_settled { runId }` | Pi ends and the end is durable |
| `turn_failed { runId }` | the turn ends with an error |
| `turn_cancelled { runId }` | the turn is cancelled |
| `turn_snapshot { runId, part, text, state }` | a resume cannot repeat what was missed |

No event carries an error message, a path or anything the agent did.

**Resuming.** The phone connects again with `Last-Event-ID`. If that id is of the same epoch and still kept, the Door repeats only what came after it. If the Door opened again, the app restarted or the id is no longer kept, the Door sends a `turn_snapshot` with the current text and goes on live. On a first connection while a turn runs, the Door sends the snapshot too.

**The phone.** The stream is read with `fetch` and a stream reader; the server-sent events parser is pure and tested. The live text shows below the Conversation, cleaned by the same `normalizePiResponse`; when the turn ends the phone reads the Conversation again and the kept answer replaces the live text. DS-005's status request goes on only while the message is **sent** or **waiting**, when no `runId` exists yet.

**Left out.** A turn already running when the Door opened is followed from the next agent message, not from its start.

## Slices

1. **Rust:** `pocket_relay.rs`: translating Pi's events (the case table), ids, what is kept, resume and snapshot; and the link from `emit`.
2. **The route:** the stream with the sign of life, the subject filter, the access checks, and the end on closing the Door or revoking the device.
3. **The phone:** the parser, connecting again with `Last-Event-ID`, the live text, its fit with DS-005's states; then the validation script.

## Acceptance

- Text appears on the phone while the turn runs, for a turn sent from the phone and for one started in the window.
- After a dropped connection the phone resumes from the last event without duplicating text.
- No event carries tools, arguments, command output, reasoning, stderr or an error message.
- Closing the Door ends the streams; revoking the device ends its stream within 15 seconds.

## Tests

Rust tests for the translation table, event ids, resume, snapshot, the size limit, the stream's access and its end. Vitest for the parser, the resume and the live text.

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: the phone shows the answer while the turn runs. No change to what a person sees in the desktop app.

[< CV-021](../index.md)

# CV-021.DS-006 - Follow the Turn

**Status:** ✅ Done 2027-01-01. The Navigator validated it on the phone: steps 4, 4b and 6 to 12 of the script below passed. Step 5 (a turn started in the window, followed live) was not reported separately. Opened 2027-01-01, after DS-005 was closed and merged. The design below was accepted by the Navigator the same day, with choices a to e ("Aceito o desenho e as escolhas a, b, c, d, e. Registre na DS-006, corrigindo a decisão sobre turnos longos, e implemente em TDD."). Built in three slices the same day; it waits for the Navigator's validation on the phone (below).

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

1. **Rust:** `pocket_relay.rs`: translating Pi's events (the case table), ids, what is kept, resume and snapshot; and the link from `emit`. **Built** (`b4772059`): the table is `src-tauri/src/pocket_relay.cases.json` (8 cases); a subject keeps 256 KiB of recent events; the epoch is the instant the Door opened with the opening's number, so two openings in the same millisecond stay apart; the end of a turn is read from the journal, as the window does (`terminal_outcome_of`).
2. **The route:** the stream with the sign of life, the subject filter, the access checks, and the end on closing the Door or revoking the device. **Built** (`6eb3d326`): `EVENTS_ROUTE` in `pocket_door.rs`; the stream's step (`next_item`) is apart from its server-sent form so it is tested without HTTP; an event that arrives both live and in the catch-up is sent once, and a stream that falls behind the live channel catches up from the subject's log. A closed relay answers `503 door_closing`. `futures-util`, already in the lock through axum, is now a direct dependency for `stream::unfold`.
3. **The phone:** the parser, connecting again with `Last-Event-ID`, the live text, its fit with DS-005's states; then the validation script. **Built:** `src/pocket/following.ts` (the parser, the events, the live text, the follower) and the live answer in `ConversationScreen.tsx`, wired in `main.tsx`.

### Choices made while building (to confirm)

- **DS-005's status request goes on while the turn runs**, not only while the message is sent or waiting as the design said. Its `settled` is the journal's, after the window recorded the turn in the Mirror, which the stream does not carry; it is what empties the composer. It costs one small request every two seconds, and only while a message of this phone is on its way.
- **Every first connection gets a snapshot**, an idle one too, so the phone always knows the state without a second request.
- **The phone connects again** a second after a drop, then after 2, 5 and 10 seconds while the computer does not answer, and at once when it is seen again; 45 seconds without a byte count as a drop. A `401` goes back to pairing, a `404` stops following.
- **The Conversation is read again at the first text of a turn**, so a turn started in the window shows its request above the live answer, and again at the end, when the kept answer replaces the live text without it blinking out.

### What the first validation found (2027-01-01)

At step 4 the Navigator saw the answer only at the end of the turn. Two measurements placed the fault. With a token of a device of its own, `curl` on the events route timed each line: straight to the Door on `127.0.0.1`, 120 `text_delta` events arrived over about four seconds of a nine-second turn; through `tailscale serve`, the phone's own path, 133 arrived over about six seconds. The Door and the proxy deliver the text live. The Navigator then saw on the phone (Chrome on Android) that the text did arrive as it was written, but below the screen: the page stayed where it was while the answer grew under it, so it was hidden under the message field until the turn ended. The screen only went to the end when it opened and only held its place when an earlier page arrived above; nothing followed the end.

**Decision (the Navigator, 2027-01-01).** The rule of CR372 holds on the phone: a reader who scrolled up keeps their place. A reader at the end follows the answer as it grows, and a send goes to the end, so the answer of a message just sent is followed. **D1:** for a reader who scrolled up, a notice, **New text below ↓**, above the message field, and a tap on it goes to the end and follows again. **D2:** "at the end" means within one line of it, measured from the page's line height. Built as `atEnd` and `placeAfter` in `src/pocket/conversation.ts`, `usePlaceInPage` and `NewTextBelow` in `ConversationScreen.tsx`. How fast the text arrives (a hundred pieces a second in bursts) was left as it is.

**Also seen.** Every measured turn announced `turn_started` twice with the same `runId`, one id apart. It did no harm in what was measured, because both came before any text: `liveTurnAfter` starts the live text again at each `turn_started`, so a second one after the first text would wipe what was shown. The cause is not yet read in the code (likely the first line of Pi arriving before the `Started` event, so the rule that announces a turn to a follower joining mid-turn fires and `Started` announces it again). Left for a test-first fix after this story's validation.

## Acceptance

- Text appears on the phone while the turn runs, for a turn sent from the phone and for one started in the window.
- After a dropped connection the phone resumes from the last event without duplicating text.
- No event carries tools, arguments, command output, reasoning, stderr or an error message.
- Closing the Door ends the streams; revoking the device ends its stream within 15 seconds.

## Tests

Rust tests for the translation table, event ids, resume, snapshot, the size limit, the stream's access and its end: `pocket_relay.rs` (12), `pocket_door.rs` (8 for the stream), `pocket_access.rs` (1), `pocket_control.rs` (1) and a source-structure test that `emit` offers each event to the relay. Vitest for the parser, the resume and the live text: `src/tests/cv021Ds006PocketFollowing.test.tsx` (15); for following the end, the reader's place and the notice: `src/tests/cv021Ds006PocketFollowEnd.test.tsx` (12), with 8 more mutations, each broken by a test. The test environment has no DOM, so the scroll itself is read on the phone, not in a test. Each rule was also checked by mutation: 21 mutations across the three slices, each broke a test; three that did not at first (the opening's number in the epoch, the sequence check between catch-up and live, a CR cut between chunks) led to stronger tests.

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: the phone shows the answer while the turn runs, for a turn sent from the phone or started in the window, and picks up after a drop without repeating text; the screen follows the answer while the reader is at the end and after a send, and shows **New text below ↓** to a reader who scrolled up. No change to what a person sees in the desktop app.

## Validation (the Navigator, on the phone)

Before starting: `pgrep -fl mirror-desktop` prints nothing, `tailscale serve status` shows no serve configuration, and the phone is paired and allowed to write from DS-005 (if not, pair it in Settings › Pocket › **Get a code** and choose **Allow writing…**).

1. **Build and open the app on the test home.**
   ```
   cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
   ```
   Expected: the Pocket's build ends with `built in`; the window opens on the home `cv021-pocket`.
2. **Open the Door.** Settings › Pocket: turn on **Allow access from the phone**. In a terminal, in the foreground: `tailscale serve 47615`. Expected: the Door is open; the terminal prints the address and keeps running.
3. **Open the Conversation on the phone.** Reload the Pocket's page on the phone and open **Meu Mirror**. Expected: the Conversation as in DS-004, with the message field.
4. **A message from the phone, followed live.** On the phone, send `Escreva três parágrafos curtos sobre o mar.` Expected: the screen goes to the end; "Sent. The computer has it.", then "A turn is running on the computer." and the answer growing below your message as it is written, with the screen going down with it so the last line stays in sight above the message field; when the turn ends the answer stays, once, with no second copy.

   **4b. Scrolled up while it is written.** Send `Escreva dez parágrafos curtos sobre o vento.` As soon as the answer starts, scroll up two or three screens and stay there. Expected: the screen does not move while the text grows; **New text below ↓** appears above the message field. Tap it: the screen goes to the end and follows the text again, and the notice is gone.
5. **A turn started in the window, followed live.** Keep the phone on **Meu Mirror**. In the window, open **Meu Mirror** and send `Conte de um a trinta por extenso, um número por linha.` Expected on the phone: within a few seconds the request appears, the running line shows and the numbers appear as they are written; at the end the answer once.
6. **What the agent does stays on the computer.** In the window, send `Rode no terminal ls e depois responda só: listei`. Expected on the phone: maybe a first sentence, then `listei`; never the command, its output or a file name.
7. **Coming back to the page.** In the window, send `Escreva dez parágrafos curtos sobre montanhas.` While it is written, lock the phone for about ten seconds and unlock it, with the Pocket's page in front. Expected: the text continues from where it was, with no paragraph or sentence repeated, and ends once.
8. **A dropped connection.** In the window, send `Escreva dez parágrafos curtos sobre rios.` While it is written, turn on airplane mode on the phone for about ten seconds, then turn it off. Expected: within about fifteen seconds the text continues, with nothing repeated, and ends once.
9. **The Door closed and opened.** With the phone on **Meu Mirror**, turn off **Allow access from the phone**, wait five seconds and turn it on again. Then send from the window `Responda só: de volta`. Expected: the phone shows no error, and within about fifteen seconds of the Door opening it shows `de volta`.
10. **The Requests list.** Settings › Pocket › **Requests**. Expected: `GET /pocket/api/v1/subjects/journey/my-mirror/events` with `200`, several times (each connection is one line), with the phone's name.
11. **Revoking ends the stream.** With the phone on **Meu Mirror**, Settings › Pocket › **Paired devices** › **Revoke** on the phone. Expected: within about twenty seconds the phone shows **Pair this phone**, saying it is no longer paired. Pair it again if you will keep testing.
12. **Tear down.** Ctrl+C in the `tailscale serve` terminal, then `tailscale serve status`: no serve configuration. Turn the Door off and close the app: `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.

The story is **ready** if steps 4 to 11 pass, 4b included. Text repeated in steps 7 or 8, or a command, its output or a file name on the phone in step 6, is a failure; note which.

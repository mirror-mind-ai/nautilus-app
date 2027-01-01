[< CV-021](../index.md)

# CV-021.DS-005 - Send a Turn

**Status:** ✅ Done 2026-12-31, the Navigator's word. Validated on the phone on the test home: steps 3 to 10 passed, steps 7 and 9 as the Navigator reported them. Built in three slices on `cv-021-mirror-pocket`; not on `main` or released until the branch is merged and the Navigator says so.

**Earlier status, kept for the record:** 🔄 Opened 2026-12-31, after DS-004 was closed. The design below was accepted by the Navigator the same day, with choices a to e ("Aceito o desenho e as escolhas a, b, c, d, e. Registre na DS-005 e implemente em TDD"). Built in three slices, all built 2026-12-31; it waits for the Navigator's validation on the phone (below).

## Outcome

A phone with write permission sends a message to a subject. The computer keeps it before anything else, the window runs it as a turn of that subject's own Conversation through the same path as sending in the window, and the phone follows it as **sent**, **waiting for the computer's window**, **running** and **settled**, or **refused** with the reason, keeping the text.

## What the reading showed (2026-12-31)

- **No `clientMessageId` exists in the code.** The turn journal (`src-tauri/src/turn_journal.rs`) is keyed by the `runId`, which the window creates (`startAgentRun`), and its record is born in `admit_turn`, inside `start_pi_invocation`, after the process registry has reserved the workspace, all under the command guard. Before that a message lives only in the composer. So the Pocket's message needs a record of its own, before the journal.
- **A `202 { runId }` cannot be answered.** While the window is stopped no `runId` exists. The Door answers an id of its own.
- **The front half of `startPacket` reads the selected subject throughout** (`selectedJourney`, `journeyThreadState`, `conversationRef`, `draftRef`, attachments, the persona chosen by button, the effective profile). Two footholds: the compaction queue already sends a text that did not come from the composer (`queued`), and `resolveAgentProfile(agentSettings, workspace)` is pure and resolves any workspace's model.

## Decisions (the Navigator, 2026-12-31)

- **a.** The `202` answers `{ messageId, state: "sent" }`, the Door's id, not a `runId`; the `runId` appears in the message's state once the window takes it.
- **b.** The text leaves the computer's record when the message is taken (from then on it is in the Pi session) and when it is refused (the phone keeps it). The disk holds the text of a pending message only.
- **c.** A subject is **busy** when a turn runs in it, a Journey's child conversation included (what the list already shows as running), or when a message of the Pocket is pending for it.
- **d.** A message pending for **20 seconds** is shown as **waiting for the computer's window**.
- **e.** No attachments, no intent choice and no persona called by `@` in this version: the conversation's own model, the persona of a persona's subject, and in a Journey the Mirror chooses.

## Decision on long turns (the Navigator, 2026-12-31)

The study measured turns of five minutes with the window hidden, minimized and the screen off, and they settled. Whether a longer turn is suspended is not measured and will not be: the exact minute matters less than the fact that macOS can change the rule, so the Pocket assumes the window may stop and defends against it.

- **The message is recorded before it is relayed.** A window that is suspended, closed or slow finds it when it runs again; nothing waits only in the phone or only in the window's memory. The same id still gives one turn.
- **The phone says only what is known.** It never shows a stalled turn as running.
- **`backgroundThrottling` is the lever, not part of this story.** If a stall is ever seen in use, the correction is to disable background throttling for the window (macOS 14 or later), decided with the Navigator at that time.

## Design

### The route

`POST /pocket/api/v1/subjects/{kind}/{id}/messages` with `{ clientMessageId, text }`, checked in this order:

1. Token, `Host`/`Origin` and write permission, as every write (`403 read_only`).
2. The subject key by the table of `conversation_subject.rs`; a subject the list does not have is `404 unknown_subject`.
3. The body: text not empty once trimmed and at most 51,200 characters (the composer's ceiling); `clientMessageId` of 8 to 64 characters of `[A-Za-z0-9_-]`; otherwise `400 bad_request`.
4. **Idempotency** by (device, `clientMessageId`): the same text answers the same `202` again; another text is `409 client_message_conflict`. The text is compared by its SHA-256, which stays after the text is dropped.
5. **Busy** (decision c): `409 busy`, nothing kept.
6. The record is written (beside, then moved over; owner only), the window is told, and the Door answers `202 { messageId, state: "sent" }`.

`GET /pocket/api/v1/subjects/{kind}/{id}/messages/{messageId}` answers `{ state, runId?, reason? }`, only to the device that sent it:

| The record | The turn journal | The phone |
| --- | --- | --- |
| pending, under 20 s | | `sent` |
| pending, 20 s or more | | `waiting` |
| taken | `admitted` or `running` | `running` |
| taken | any later phase, or no record any more | `settled`, and the phone reads the Conversation again |
| refused | | `refused`, with the reason |

No road reaches `running` without a live journal record.

### The record

`homes/<homeId>/pocket-inbox.v1.json`, in the app's data folder, per home as the devices, never in the Mirror home. A message: `messageId`, `deviceId`, `clientMessageId`, `subjectKey`, `textSha256`, `text` while pending, `receivedAt`, `state` (`pending`, `taken`, `refused`), and `runId` or `reason` when it has one. Every change reads the file, changes it and writes it under one lock of the process, so the Door and the window never write over each other. Pending messages are never pruned (at most one per subject, by decision c); resolved ones are kept for a bounded count, so a repeated send is still answered.

**Taken exactly once.** `start_pi_invocation` takes an optional `pocket_message_id`. Inside the reservation, under the command guard, it checks the message is pending for that subject, admits the journal, and marks it taken with the `runId`. A reloaded window or two triggers at once cannot make two turns: the second finds the message taken. A failure between the journal's admission and the mark refuses the start, and the `admitted` record that never ran is left to the existing recovery of inactive turns.

### How the window finds and admits it

A Tauri event, `nautilus-pocket-message`, is the quick word; reading the pending messages is the recovery, when the window opens, when it becomes visible again and when a turn of that subject ends, since a suspended webview may lose an event.

The admission that receives the subject (DS-001's recommendation) is the front half of `startPacket` made a function with an explicit context: the subject's thread, generation, metadata and transcript read by the functions `restoreConversation` uses, the main workspace's profile by `resolveAgentProfile`, the persona of the subject (decision e). The back half of `startPacket` already keys everything on its owner; the one change is that a text that did not reach the agent goes back to the record, refused with the reason, not to the composer. A passing reason (the window still loading) does not refuse: the message stays pending for the next trigger. **The window's selection does not change**; a person looking at that subject sees the turn live.

## Slices

1. **Rust:** the record, the POST route, the state read, the taking inside `start_pi_invocation`, and the window's commands to list and refuse. **Built 2026-12-31:** `src-tauri/src/pocket_inbox.rs` (the record, `take_message`, `pocket_pending_messages`, `pocket_refuse_message`), the routes in `pocket_door.rs`, `turn_phase_of` and the optional `pocket_message_id` of `start_pi_invocation` in `main.rs`. A turn sent in the window is admitted as before.
2. **The window:** the admission extracted, covered first by tests of today's path, plus the event and the recovery read. **Built 2026-12-31**, with the choices below.
3. **The phone:** the composer and the states; then validation with a settlement check against the test home. **Built 2026-12-31:** `src/pocket/sending.ts` (the two requests, the composer's rules, the words of each state), the composer under the Conversation (`ConversationScreen.tsx`) and the following in `main.tsx`. The phone keeps one `clientMessageId` for a text until the computer answers it for good, so pressing Send again after no answer is the same message; a changed text, or a refused one, is a new message. It asks every 2 seconds, and when it is seen again, what became of the message. The message shows below the Conversation only while it is **sent** or **waiting**; when it runs the phone reads the Conversation's end, which holds it, so it never shows twice, and reads it again when the turn settles. Two limits of this version: a message followed is forgotten by the phone when the person goes **Back** (it still runs on the computer), and a message the Door no longer knows (after binding another home) is asked about until the person leaves the Conversation.

### Choices made while building slice 2 (the Navigator's to confirm)

- **`startPacket` takes the turn's subject instead of being moved out.** It gains an optional turn of the phone (`PocketTurn`: the message, its subject's thread, active generation and conversation). The selected subject is read once, at the top, as the turn's subject when no message of the phone is given; everything after reads the turn's own (`turnJourney`, `turnThreadState`, `turnConversationEntry`, `turnHistoryScope`). A send of the window does what it did; nine older wiring tests were updated for the new names only, and the whole suite is the net. Moving the 850 lines into a module would have been the larger change for the same seam.
- **What waits and what is refused.** A message waits for the window's next look while the window is not ready (home, native registry, agent settings), while another turn is between admission and reservation, while its subject has a turn running or finishing (a Journey's child conversation included, as decision c), and, when its conversation is the one in view, while the window's own availability blocks a send there. It is refused, with the reason, when its subject was never started or cannot be read on the computer, belongs to the other build, has agent settings with errors or a model that is not available, when the conversation's authority changed, and when the native admission rejects it, including a send of the window that reached the same conversation first.
- **The window looks** when it becomes ready, when it hears the Door's word, when it is seen again, and at the end of every turn that ran, one message at a time.
- **What the window shows.** The turn appears in the window's runtime and its Activity, and live in its conversation when that is the one in view. The composer, its files, its notices and the sidebar view are left alone.
- **Tests:** the pure choices (`src/domain/pocketTurns.ts`, 8 tests, four mutations each break one), the message id carried to `start_pi_invocation` (2), the window's storage of the record (4) and the wiring of `App.tsx` (9). No test runs the whole window with a message of the phone, as no test runs a whole send today; the phone's validation in slice 3 does.

## Acceptance

- A message sent while the window is not answering is still found and run when the window answers, once, and the phone showed **sent** or **waiting for the computer's window** meanwhile, never **running**.
- Only a write-permission device sends; others get 403.
- The turn runs in the window and appears there, without changing the window's selection.
- Settlement completes: the projection is saved and the message reaches the Mirror conversation of the test home, checked by reading that home's conversations.
- The same `clientMessageId` sent twice produces one turn.
- A busy subject answers busy and keeps the text on the phone.
- The phone shows the running state and, when the turn ends, reloads the Conversation.

## Tests

The phone: `src/tests/cv021Ds005PocketComposer.test.tsx` (15: the requests, the refusals, the ids, the composer's rules, the screen); four mutations of the composer's rules each break a test.

Rust tests for the record, idempotency, conflict, busy, read-only, durability and taking once: `pocket_inbox.rs` (13), `pocket_door.rs` (7 for the two routes, plus the state route among those that need a token) and a structure test that the message is taken inside the admission (`main.rs`). Six mutations of the central rules (busy, the text dropped, the pending check before the admission, `admitted` shown as running, another device's message, the window told once) each break a test. `start_pi_invocation` itself is not run by a test, as before; `take_message` carries its rule. Vitest for the window's admission and the phone's composer. A settlement check against the test home.

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: a phone allowed to write sends a message, what it is told, what the window does and what is kept on the computer. Nothing new in the desktop app beyond the turn already visible there.

## Validation (the Navigator, on the phone: passed)

Before starting: `pgrep -fl mirror-desktop` prints nothing, `tailscale serve status` shows no serve configuration, and the phone is paired from DS-003 (if not, pair it again in Settings › Pocket › **Get a code**).

1. **Build and open the app on the test home.**
   ```
   cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
   ```
   Expected: the Pocket's build ends with `built in`; the window opens on the home `cv021-pocket`.
2. **Open the Door.** Settings › Pocket: turn on **Allow access from the phone**. In a terminal, in the foreground: `tailscale serve 47615`. Expected: the Door is open; the terminal prints the address and keeps running.
3. **Let the phone write.** Settings › Pocket › **Paired devices**: **Allow writing…** on the phone, and confirm. Expected: the phone is listed as writing.
4. **Send from the phone, the window elsewhere.** In the window, open the persona **doctor**. On the phone, open **Meu Mirror**, type `Responda só: olá do celular` and press **Send**. Expected: the message below the Conversation with "Sent. The computer has it.", then it goes and "A turn is running on the computer." shows, then the answer `olá do celular`. In the window, **doctor** stays open; opening **Meu Mirror** afterwards shows the message and the answer.
5. **Send from the phone, the window on the same conversation.** In the window, open **Meu Mirror** and type `rascunho` in its composer without sending. On the phone, send `Responda só: dois`. Expected: the turn appears live in the window; the window's composer still holds `rascunho`; the phone shows the answer `dois`.
6. **Busy keeps the text.** In the window, send `Rode no terminal sleep 60 e responda só: pronto`. While it runs, on the phone, send `Responda só: três`. Expected: a red line "A turn is running in this conversation, or a message waits for it. Send when it ends." and `Responda só: três` stays in the field. When the window shows `pronto`, press **Send** again on the phone. Expected: the answer `três`.
7. **The window not answering.** In the window, right-click › **Inspect Element**; in the inspector, **Sources**, press the pause button (Pause script execution). On the phone, send `Responda só: quatro`. Expected: "Sent. The computer has it.", then after about 20 seconds "Waiting for the computer's window.", never "A turn is running". In the inspector, press the button again to resume. Expected: within a few seconds the phone says a turn is running and then shows `quatro`, once. If it still waits after ten seconds, minimize the window and bring it back (the window looks again when it is seen) and note that it needed this. Close the inspector.
8. **A read-only phone cannot send.** Settings › Pocket › **Paired devices**: **Make read-only** on the phone. On the phone, send `Responda só: cinco`. Expected: a red line "This device can only read. Allow it to write in the app on the computer." and the text stays in the field. Allow writing again if you will keep testing.
9. **Settlement reached the Mirror.** In a terminal:
   ```
   sqlite3 "file:$HOME/Mirror Homes/cv021-pocket/memory.db?mode=ro" "select m.created_at, m.role, substr(replace(m.content, char(10), ' '), 1, 60) from messages m join conversations c on c.id = m.conversation_id where c.journey = 'my-mirror' order by m.created_at desc limit 8;"
   ```
   Expected: the requests `Responda só: quatro`, `três`, `dois` and `olá do celular` with their answers, each once. The file is opened read-only.
10. **The Requests list.** Settings › Pocket › **Requests**. Expected: `POST /pocket/api/v1/subjects/journey/my-mirror/messages` with `202`, one `403` from step 8, `409` from step 6, and `GET …/messages/pm-…` with `200`, all with the phone's name.
11. **Tear down.** Ctrl+C in the `tailscale serve` terminal, then `tailscale serve status`: no serve configuration. Turn the Door off and close the app: `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.

The story is **ready** if steps 3 to 10 pass. A second answer to one message in step 7 or step 9 is a failure; note which. The same `clientMessageId` sent twice is not reproduced by hand: the Door's and the record's tests carry it.

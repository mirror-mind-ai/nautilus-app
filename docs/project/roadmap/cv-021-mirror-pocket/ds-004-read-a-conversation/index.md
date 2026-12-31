[< CV-021](../index.md)

# CV-021.DS-004 - Read a Conversation

**Status:** ✅ Done 2026-12-31, the Navigator's word. Built in `cv-021-mirror-pocket`; validated on the phone by the Navigator (steps 3 to 9 passed, steps 1, 2 and 10 confirmed). Not on `main` or released: it merges with the capability's next coherent unit.

## Outcome

`GET /pocket/api/v1/subjects/{kind}/{id}/conversation?before=<cursor>&limit=<n>`, where kind is `journey` or `persona` and id is the Journey's or the persona's own id. It answers `{ entries: [{ id, role, text, createdAt, persona?, attachments?, chapter?, unfinished? }], before, running }`: one page, oldest first, the last `limit` entries (30 by default, 1 to 100) before the cursor, or the last ones without it. `before` is the cursor of the page before, `null` at the beginning. The phone opens a subject's Conversation at its end and loads the page before when asked.

## How the window reads a Conversation (read before building)

`restoreConversation` (`src/app/App.tsx`) loads the subject's thread (`load_journey_thread`), the stored projection of its active generation (`load_dedicated_journey_conversation`: turns, corrections, attachments) and the Pi transcript (`inspect_dedicated_pi_transcript`, by default only the current chapter), and projects them in the frontend (`projectPiBackedConversationSurface`): requests and answers with text, corrections left out, answers cleaned by `normalizePiResponse`, notes before a turn's final answer marked `trail`, chapter dividers, anchors for interrupted turns.

For a Journey and for a persona the reading is the same: only the key differs (`<id>` or the persona's subject key, by `conversationSubject.cases.json`). Study question 2 is answered: no persona command to list. Two differences matter to the phone: a Journey also has child conversations (`desktop_conversation`) and its Mirror history; and a Journey's answers can each be signed by a different persona.

## Decisions (the Navigator, 2026-12-31)

- **Paging from the end**, as a messaging app does; the cursor is the Door's, never a position the phone computes.
- **Only the subject's own Conversation.** A Journey's child conversations and its Mirror history are not shown; a later story takes them if they are missed.
- **Only each turn's final answer.** The notes the agent leaves before the answer, its tool calls and its reasoning stay on the computer. So the acceptance reads "the same requests and final answers", not "the same messages".
- **A discreet signature** (`◇ Name`) on an answer of a Journey signed by a persona. In a persona's own Conversation its own answers are not signed; another persona's are.
- **A short line** for the files a request sent (their number, not their names) and for the place where a chapter closed.

## How it is built

- **The Door reads the files itself** (`src-tauri/src/pocket_conversation.rs`), never asks the window, which keeps reads direct and independent of a window that may be suspended. It reads the subject's thread, checks its build and its session as the window does, reads the whole active branch with the reader's light first pass (`read_light_active_pi_branch`, the text of requests and answers only, no native content) and the projection's corrections, under the window's command guard and off the async threads.
- **Only the rules that change what is read are applied in Rust:** a correction is not a request (the window's `claimedCorrectionEntries`, ambiguity included), an entry without text is skipped, an empty request does not split a turn, and a turn shows its last answer with text. The answer goes out as Pi wrote it; the phone cleans it with the window's own `normalizePiResponse`, imported, not copied.
- **One table of cases for both sides**, `src/domain/pocketConversation.cases.json`: the window's projection plus "requests and final answers" (Vitest) and the Door's reader (Rust) must give the same list. A rule changed on one side breaks the other's test.
- **Pages** are cut from the whole list; the cursor is the id of the page's oldest entry. A cursor that names no entry any more (Pi rewrote the branch) answers `409 cursor_stale`, and the phone reads the end again.
- **Refusals:** a kind or an id no conversation can be held to, or a subject this Mirror does not have, `404 unknown_subject` (a subject with no thread yet is an empty Conversation when the subject list knows it); a thread of another build `409 other_build`; anything unreadable `503 conversation_unavailable`; a bad page `400 bad_request`. Every answer is `Cache-Control: no-store`.

Three choices were made while building, and are the Navigator's to confirm:

- **A turn that did not finish** shows the line "This turn did not finish." instead of its last note, unless it is the turn running now. The Door tells it by how Pi stopped the turn's last answer entry (`stop` or `length` is finished; an entry without the field is trusted as finished, so an older session is not shown as broken). The window tells it by a failed turn record instead, so this rule is tested on the Door side alone, and the two can differ on an interrupted turn.
- **The files of a request** are counted from the request's own selection block, the one the doorman already reads (`selected_file_names`, extracted from `doorman_prompt`), not from the window's projection.
- **Text is shown as plain text**, with its line breaks; the window's Markdown rendering is not on the phone.

## Acceptance

- Tapping a subject shows the same requests and final answers, in the same order, as the window for that subject.
- The Conversation opens at its end; earlier messages load one page at a time with **Load earlier messages**, keeping the reader's place.
- Works for a persona and for a Journey.
- A Journey's answer signed by a persona shows its name; attachments, a closed chapter and an unfinished turn show as a short line.
- A turn running on the computer is said; coming back to the page reads the end again.

## Tests

- `src/tests/cv021Ds004PocketConversation.test.ts`: the table of cases against the window's projection (7).
- `src-tauri/src/pocket_conversation.rs`: the same table against the Door's reader, an unfinished turn, a running turn, files, paging, the cursor, corrections and the reading from a laid-out folder (11). Four mutations (corrections, finishing, the chapter mark, final against first answer) each break two tests.
- `src-tauri/src/pocket_door.rs`: the route for a Journey and a persona, the persona's own signature, unknown subjects never read, a subject with no thread, and every refusal (5, plus the route among those that need a token).
- `src/tests/cv021Ds004PocketConversationScreen.test.tsx`: the page request, its refusals, merging and keeping place, the cleaning, and the screen (13).

## Manual

`docs/manual/guide/settings.md`, "Can I read my Mirror from my phone?", and its Portuguese pair: the phone reads Conversations, what it shows and what stays on the computer.

## Validation (the Navigator, on the phone: passed)

Before starting: `pgrep -fl mirror-desktop` prints nothing, and `tailscale serve status` shows no serve configuration. The phone is still paired from DS-003; if not, pair it again (Settings › Pocket › **Get a code**).

1. **Build and open the app on the test home.**
   ```
   cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
   ```
   Expected: the Pocket's build ends with `built in`; the window opens on the home `cv021-pocket`.
2. **Open the Door.** Settings › Pocket: the name is still pasted; turn on **Allow access from the phone**. In a terminal, in the foreground: `tailscale serve 47615`. Expected: the panel says the Door is open; the terminal prints the address and keeps running.
3. **Open a Journey.** On the phone, open the address (`/pocket/`), then tap **Meu Mirror**. Expected: a header with **Back** and "Meu Mirror", the Conversation at its end, the latest message in view. Each request on the right, each answer on the left.
4. **Same as the window.** On the computer, open the Journey **Meu Mirror**. Expected: the requests and the final answers on the phone are the same, in the same order, as in the window; the window may show more between them (the agent's notes and tool calls), the phone does not.
5. **Earlier messages.** On the phone, scroll to the top. Expected: **Load earlier messages** if the Conversation has more than 30 entries, otherwise none. Tapping it shows **Loading…**, then the earlier messages above, and the message you were reading stays in view.
6. **A persona.** **Back**, then tap the persona **doctor** (by the name the list shows). Expected: its Conversation, with no `◇` signature on its own answers.
7. **A turn running.** In the window, in **Meu Mirror**, send: `Rode no terminal sleep 60 e responda só: pronto`. On the phone, **Back** and open **Meu Mirror** again. Expected: your message last, and "A turn is running on the computer." below it, with no answer yet.
8. **Coming back reads the end.** When the window shows the answer, switch to another app on the phone and back. Expected: "pronto" as the last answer, and no line about a running turn.
9. **The Requests list.** On the computer, Settings › Pocket › **Requests**. Expected: `GET /pocket/api/v1/subjects/journey/my-mirror/conversation` and the persona's route, with `200`, and the phone's name.
10. **Tear down.** Ctrl+C in the `tailscale serve` terminal, then `tailscale serve status`: no serve configuration. Turn the Door off in the app and close the app: `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.

The story is **ready** if steps 3 to 9 pass. Step 5 without the button, in a Conversation of 30 entries or fewer, is a pass. A difference in step 4 is a failure: note which request or answer differs.

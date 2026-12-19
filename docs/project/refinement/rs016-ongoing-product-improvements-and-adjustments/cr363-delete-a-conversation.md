[< RS016](index.md)

# CR363: Delete a Conversation

**Status:** done 2026-12-19; the Navigator said it works in production and to close it. Released in alpha.40 (code `99b80126`, merged into `main` with the release as `e7664693`) with the Core preview `mirror-mind@0.45.0-next.1`, which carries the call. Earlier: in_progress from 2026-12-09, built on `cr-363-delete-a-conversation` and validated in the dev app against a local Core.
**Driver:** Navigator
**Requested:** on 2026-12-09, in this Journey, while validating CR362 in the dev app: deleting a conversation, confirmed in the dialog, answered "Deleting Conversations is not available in Nautilus yet." and the Navigator asked for a CR to implement it "as soon as we finish here".

## Friction

**Observed (the Navigator, 2026-12-09, dev app):** Delete Conversation… opens its confirmation, and confirming it fails with the sentence above. The conversation stays.

**Read from the code (2026-12-09), not observed beyond that report.**

- `src-tauri/src/main.rs` (the Tauri command that takes a Journey and a conversation id, about line 1517) answers `Err(not_carried("Deleting Conversations"))` before touching any state, and `src-tauri/src/mirror_host_bridge.rs` (about line 537, the catalog route `delete`) does the same. The comment names the origin: "CV-010.DS-005 decision 3 of phase 2: refused before any Desktop state is reserved." So this is a **deliberate refusal of the 0.3 line**, not a bug of a recent change; the sentence is the one every route the line does not carry gives (`not_carried`).
- The frontend still offers the act: the sidebar's conversation menu (`ConversationEntryContextMenu`) and, since CR362, the Activity's conversation line, each with a confirmation that promises "Its local history, drafts, sessions, chapters and generated Mirror Core records will be removed." The dialog's promise is larger than anything the app can do today.
- What deleting would have to remove is not read yet: the Desktop conversation record, its Pi session files, the Mirror Core's records of that conversation, the drafts, the worked-conversations line and the saved selections. Which of these the TypeScript Core can remove, and whether it has a command for it, is the first thing to measure.

**What a person loses.** An offered act that always fails, after a confirmation that warns of permanence. Until it is built, either the menus should not offer it or the refusal should be said before the dialog, not after.

## Decided (the Navigator, 2026-12-09: "Implemente seguindo suas recomendações")

- The dialog's text and the notice as proposed; the refusals mapped as proposed.
- One copy of the database per generation is accepted (no Core call for several conversations).
- The pin moves inside this CR, as its own commit, after the Core's release and on the Navigator's word, reading the release's notes.

## Built, and validated by the Navigator in the dev app (2026-12-09)

The Navigator ran the whole script against the local, uncommitted pin and a rehearsal home, and reported that every step worked: the dialog's text, the notice naming the copy, only the open conversation moving the view, two copies for a conversation with two generations, the Activity route and Delete refused in motion. This was against the Core's local `main`, not a release; the CR stays open until a Core release carries the call and the app pins it.

- `mirror-host/host.mjs`: `deleteConversation` passed to the Core as given; a Core without it answers `CoreCallMissingError` / `not_in_this_core` instead of an internal error.
- `src-tauri/src/mirror_host_bridge.rs`: `delete_conversation` (and `delete_conversation_using`, with the transport injected) reads each answer: a confirmed receipt keeps its backup; `conversation_unavailable` counts as **already gone**; `backup_failed`, `unknown_journey`, `invalid_request`, a database not `current` and a Core without the call read as sentences that say nothing was deleted; a host that never got the request refuses, one that lost the answer "does not know". The catalog route `delete` is gone. `mirror_host.rs`: the call gets the 300 s deadline of a migration, since it copies the whole database first.
- `src-tauri/src/main.rs`: `delete_desktop_conversation` no longer refuses; it reserves the 0.2 line's two-phase operation again and answers with a summary (`conversationId`, `journeyId`, `backups`, `alreadyGone`). `settle_desktop_conversation_deletion_in_mirror` asks the Core one generation at a time and writes each answer to `pending-deletion.json` (`receipts`) before the next. A refusal before anything was deleted abandons the reservation; a stop after a generation was deleted, or an unknown outcome, keeps it, and the next load of the Journey's conversations finishes it. After the catalog entry and the files, the append outbox forgets the deleted thread's items.
- Frontend: `src/domain/conversationDeletion.ts` (the dialog's text, the notice naming each copy, and which deletion moves the view); `deleteDesktopConversation` returns and checks the summary; only the conversation on screen sends the view to the Journey's root; the status line keeps one path per line and wraps a long one.

**One departure from the proposal, by reading:** `conversation_unavailable` is not shown as a refusal. An interrupted deletion that resumes meets it for every generation already deleted, and the 0.2 line counted such ids as already missing; a conversation the Core no longer has is removed from the app, and the notice says no copy was needed.

**Tests (seen failing first):** `src/tests/cr363HostDeleteConversation.test.mjs`, `src/tests/cr363ConversationDeletion.test.ts`, the module `cr363_conversation_deletion_tests` in `main.rs`, and three tests in `mirror_host_bridge.rs`; older shape tests that named the refusal were updated. Suites in a clean environment: frontend 456 files / 3894 tests (11 skipped), cargo 695 passed; build passes. The contract test, run against the Core's local `main` (`7977516f`) on a scratch home with `MIRROR_CORE_CHECKOUT` set, passed: deleted behind an owner-only backup, refused a second time and for an unknown Journey. Not observed running in the app.

## The Navigator's request (2026-12-09, second word)

The Core gained the missing call in its CR234, merged on the Core's local `main`, not pushed, no release; no release is to be asked now. What the app is to do: call `deleteConversation` through the host with the open conversation's ids; remove the Tauri refusal; rewrite the confirmation (permanent, no undo in Nautilus, a copy of the database stays in `backups/`, naming the receipt's path), decided with the Navigator before building; map each refusal to a clear sentence; decide what the app shows when the conversation on screen is deleted. Before building, answer by reading the app: how a window is bound to its session and what happens to the closed session; what else must go with the conversation; how the Core is pinned and what this CR does at a release. The CR may be planned and tested against a local Core checkout, and closes only after the release. The pin is changed only on the Navigator's word.

## The Core's contract (read on the Core's `main` at `7977516f`, `ts/src/conversation/hostCalls.ts`)

`deleteConversation(dbPath, { conversationId, journeyId })` in `mirror-mind/desktop` answers `{ conversationId, journeyId, backup: { path, sha256, sizeBytes } }`. It opens only a `current` database (`DatabaseNotCurrentError`). It refuses with `ConversationCallRejectedError` and changes nothing on `invalid_request`, `unknown_journey`, `conversation_unavailable` (missing, of another Journey, or already deleted) and `backup_failed`. Before deleting it copies the whole database to `backups/pre-conversation-deletion-<id>-<stamp>-<random>.db` (0600, never removed by the Core), then in one transaction deletes the messages and the embedding, keeps memories, provider calls and identity integrations unlinked, and closes the sessions bound to the conversation. **One conversation per call.**

## Read in the app (2026-12-09), not run

- **A conversation of the app is not one conversation of the Core.** A catalog entry (`desktop_conversation`) carries `authority.generations[]`; each generation has its own Pi session (`piSessionId`, `piSessionFile` under the home state's `pi-sessions/`) and its own Core conversation (`mirrorConversationId`). Restarting a conversation adds a generation. Deleting one conversation of the app therefore means one Core call **per generation**, each with its own full copy of the database. The `conversationId` the dialog holds (`desktop-conversation-…`) is the app's, not the Core's: the Core's ids are the generations' `mirrorConversationId`.
- **The old deletion is still in `src-tauri/src/main.rs`, switched off.** `recover_pending_desktop_conversation_deletion` writes `pending-deletion.json` (`reserved`, then `mirror_deleted`), calls the Core for all generations, removes the catalog entry, then `remove_desktop_conversation_files` deletes each generation's Pi session file and the thread's `conversation-segments/` and `dedicated-journey-conversations/…/threads/` folders. It is reached on every catalog load as recovery. It called the Python catalog script with all ids at once and tolerated `alreadyMissingConversationIds`; that route now answers `not_carried` (`mirror_host_bridge.rs`, `"delete"`), and the command itself (`delete_desktop_conversation`) answers the refusal before reaching it.
- **Window and session.** The Core's `sessionId` is the generation's Pi session file path (`ensure_conversation` in `mirror_host_bridge.rs`). The app calls `ensureConversation` only when a generation is created, restarted or recovered, never per turn; turns reach the Core by `appendConversationMessages` naming the generation's Core conversation. Pi runs with `--no-extensions`, and the person's `mirror-logger` is kept out (`pi_global_extensions.rs`). So the Core's "a later write in that window reopens a new conversation" has no path in the app as long as the app removes the entry and the Pi files in the same act: the closed session stays closed.
- **What else goes with it.** In the shell: the catalog entry, the Pi session files, the chapters and the thread folders (above). In the frontend (`confirmDesktopConversationDeletion` in `App.tsx`, already written): the composer draft, the hidden-conversation choice, the last selection and the Activity line. **Not yet read:** the append outbox (`mirror-append-outbox.json`): an item still queued for a deleted generation would be retried against a conversation the Core no longer has.
- **The conversation on screen.** After a deletion the frontend sends the Journey to its root conversation whenever the deleted conversation is of the selected Journey, even when another conversation of that Journey is open. Only the open one should move the view.
- **The pin.** `mirror-host/pin.json` pins `mirror-mind` 0.44.2 (release `v0.44.2`, commit, a tarball vendored under `vendor/mirror-host/`, its sha256 and integrity, `desktopApiVersion` 1); `scripts/mirror_host_pin.mjs materialize` builds the runtime and refuses any byte whose hash differs. A new pin brings every Core change since 0.44.2, not only CR234.

## Plan

1. **Tests first, seen failing**, at each layer:
   - Rust, with the host transport injected as the existing append and rename tests do: the command no longer refuses; one call per generation with the generation's `mirrorConversationId`; each receipt kept; a refusal on the first generation leaves everything whole; a crash between generations is finished by recovery, where `conversation_unavailable` for a generation already recorded as deleted counts as gone; each refusal maps to its sentence; outbox items of the deleted generations are dropped.
   - `mirror-host/host.mjs`: `deleteConversation` dispatched; a Core without it answers a named refusal instead of a `TypeError`.
   - Frontend: the dialog's agreed text; the notice with the backup path; only the open conversation moves the view.
2. **Code:** rebuild the reserved/settled operation on the Core call, one generation at a time, recording each deleted generation and its receipt in `pending-deletion.json`; remove the refusal in the command and the catalog route.
3. **Until the Core is released:** the suites run with the host mocked, and one contract test runs `host.mjs` against `lib/desktop.js` of a local Core checkout on a throwaway home, skipped when no checkout is named. For the dev app, a **local, uncommitted** pin to a tarball packed from the Core's local `main`, materialized only in this CR's worktree, against a throwaway home. That pin is never committed and the CR cannot close on it.
4. **At the Core's release**, on the Navigator's word: vendor the released tarball, update `pin.json`, materialize, read the Core's notes for everything else the new pin brings, run the suites, validate again.

## Decisions for the Navigator

1. The dialog's text and the notice after deleting (proposal in the turn of 2026-12-09).
2. Restarted conversations: one copy of the database per generation is accepted, or the Core is asked for a call that deletes several conversations behind one copy (another Core CR).
3. The pin: inside this CR as its own commit, or a separate CR that moves the Core.

## Measured before the Core's call (2026-12-09, by reading; superseded by the contract above)

- **The Core knows how to delete a conversation, but does not offer it to the app.** In the pinned Core (`mirror-mind@0.44.2`, `ts/src/conversation/conversationDeletion.ts`) `deleteConversation(db, id)` deletes a conversation's own rows (`messages`, `conversation_embeddings`) and keeps what outlives it with its link cleared (`identity_integrations`, `llm_calls`, `memories`, `runtime_sessions`); a memory extracted from the conversation stays. It is used by `discard-current`, by the removal of imported Pi conversations and by Journey deletion. The library the app talks to (`lib/desktop.js`, dispatched by `mirror-host/host.mjs`) exports `ensureConversation`, `appendConversationMessages`, `renameConversation`, `rebindConversationJourney` and the reads, **and no delete**.
- **Why the 0.3 line refused:** the CV-010 DS-005 record says it plainly: "Delete is destructive, so it needs its own story and decision", and lists it among the routes not carried; the Python-era catalog script had `delete`, the TypeScript library had no call for it.
- **What the app used to do (before the 0.3 line, `src-tauri/src/main.rs` at `798cf83a^`):** refuse while the Journey is working, reserve a two-phase operation file (`reserved`, then settled) with recovery of a half-finished deletion, and remove the Desktop catalog entry and its authority. That part is the app's own and could be rebuilt; the Core's rows could not be reached except through the Python script, which no longer runs.
- **Consequence:** a complete delete needs a **host call in the Core** (a `deleteConversation` in `lib/desktop.js` that opens a `current` database like its siblings, refuses what is not the Journey's, and runs the routine in a transaction), then a new pin of the embedded Core. That is a Core change with its own authorization, branch, gates and release. An app-only delete (catalog entry, Pi session, drafts, the Activity line) is possible without it, but would leave the conversation's rows in the Core, which the dialog's promise denies.

### Decisions for the Navigator

1. **Authorize the Core change** (a delete host call, in the TypeScript Core's checkout and release path), or choose the app-only delete knowing the Core keeps the rows.
2. **What the dialog promises:** the Core's rule keeps memories extracted from the conversation. The text must say so, or the rule must change.
3. **Recoverable or permanent:** the old app deletion was permanent after a two-phase settle; say whether that stays.
4. **Order:** the Core part first and then the app, or the app side behind a flag until the Core ships.

## What would be planned

1. **Measure first:** done by reading, see Measured above. The Core has the routine and no host call; the Core part is its own authorization and its own repository.
2. **Decide with the Navigator:** what the dialog promises, whether deletion is permanent or recoverable, and what happens to the conversation's memories already extracted.
3. **Tests first** at each layer that changes (Rust command, host route, frontend), including that a failed deletion leaves the conversation whole.
4. **Validate in the dev app** with a throwaway conversation, in the sidebar and in the Activity.
5. Until it is built, the interim choice for the menus (offer and refuse, disable with the reason, or hide) belongs to the Navigator.

## Not Done

Nothing built.

## Falsifier

If the Core already deletes a conversation and only the Tauri command refuses, the work is small and lies in this repository alone. If the Core has no deletion, the work begins in the Core and this CR waits on it.

## Closure (2026-12-19)

The Navigator said: it can be closed, it works in production. The condition this record set, a Core release carrying the call and a new pin of the app, was met by alpha.40. The account of the run in production was not given to this record. The Core is a preview under npm's `next` tag, not a stable release.

[< RS016](index.md)

# CR363: Delete a Conversation

**Status:** in_progress 2026-12-09; measured by reading, nothing built; waits on the Navigator's decisions and on authorization for a Core change
**Driver:** Navigator
**Requested:** on 2026-12-09, in this Journey, while validating CR362 in the dev app: deleting a conversation, confirmed in the dialog, answered "Deleting Conversations is not available in Nautilus yet." and the Navigator asked for a CR to implement it "as soon as we finish here".

## Friction

**Observed (the Navigator, 2026-12-09, dev app):** Delete Conversation… opens its confirmation, and confirming it fails with the sentence above. The conversation stays.

**Read from the code (2026-12-09), not observed beyond that report.**

- `src-tauri/src/main.rs` (the Tauri command that takes a Journey and a conversation id, about line 1517) answers `Err(not_carried("Deleting Conversations"))` before touching any state, and `src-tauri/src/mirror_host_bridge.rs` (about line 537, the catalog route `delete`) does the same. The comment names the origin: "CV-010.DS-005 decision 3 of phase 2: refused before any Desktop state is reserved." So this is a **deliberate refusal of the 0.3 line**, not a bug of a recent change; the sentence is the one every route the line does not carry gives (`not_carried`).
- The frontend still offers the act: the sidebar's conversation menu (`ConversationEntryContextMenu`) and, since CR362, the Activity's conversation line, each with a confirmation that promises "Its local history, drafts, sessions, chapters and generated Mirror Core records will be removed." The dialog's promise is larger than anything the app can do today.
- What deleting would have to remove is not read yet: the Desktop conversation record, its Pi session files, the Mirror Core's records of that conversation, the drafts, the worked-conversations line and the saved selections. Which of these the TypeScript Core can remove, and whether it has a command for it, is the first thing to measure.

**What a person loses.** An offered act that always fails, after a confirmation that warns of permanence. Until it is built, either the menus should not offer it or the refusal should be said before the dialog, not after.

## Measured (2026-12-09, by reading; nothing run, nothing changed)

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

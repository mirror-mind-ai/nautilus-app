[< RS016](index.md)

# CR363: Delete a Conversation

**Status:** captured 2026-12-09; read against the code, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-09, in this Journey, while validating CR362 in the dev app: deleting a conversation, confirmed in the dialog, answered "Deleting Conversations is not available in Nautilus yet." and the Navigator asked for a CR to implement it "as soon as we finish here".

## Friction

**Observed (the Navigator, 2026-12-09, dev app):** Delete Conversation… opens its confirmation, and confirming it fails with the sentence above. The conversation stays.

**Read from the code (2026-12-09), not observed beyond that report.**

- `src-tauri/src/main.rs` (the Tauri command that takes a Journey and a conversation id, about line 1517) answers `Err(not_carried("Deleting Conversations"))` before touching any state, and `src-tauri/src/mirror_host_bridge.rs` (about line 537, the catalog route `delete`) does the same. The comment names the origin: "CV-010.DS-005 decision 3 of phase 2: refused before any Desktop state is reserved." So this is a **deliberate refusal of the 0.3 line**, not a bug of a recent change; the sentence is the one every route the line does not carry gives (`not_carried`).
- The frontend still offers the act: the sidebar's conversation menu (`ConversationEntryContextMenu`) and, since CR362, the Activity's conversation line, each with a confirmation that promises "Its local history, drafts, sessions, chapters and generated Mirror Core records will be removed." The dialog's promise is larger than anything the app can do today.
- What deleting would have to remove is not read yet: the Desktop conversation record, its Pi session files, the Mirror Core's records of that conversation, the drafts, the worked-conversations line and the saved selections. Which of these the TypeScript Core can remove, and whether it has a command for it, is the first thing to measure.

**What a person loses.** An offered act that always fails, after a confirmation that warns of permanence. Until it is built, either the menus should not offer it or the refusal should be said before the dialog, not after.

## What would be planned

1. **Measure first:** what a Desktop conversation consists of on disk and in the Core, what the Core can delete today, and why the 0.3 line refused (read the CV-010 DS-005 record). If the Core has no deletion, the Core part is its own authorization and its own repository.
2. **Decide with the Navigator:** what the dialog promises, whether deletion is permanent or recoverable, and what happens to the conversation's memories already extracted.
3. **Tests first** at each layer that changes (Rust command, host route, frontend), including that a failed deletion leaves the conversation whole.
4. **Validate in the dev app** with a throwaway conversation, in the sidebar and in the Activity.
5. Until it is built, the interim choice for the menus (offer and refuse, disable with the reason, or hide) belongs to the Navigator.

## Not Done

Nothing built.

## Falsifier

If the Core already deletes a conversation and only the Tauri command refuses, the work is small and lies in this repository alone. If the Core has no deletion, the work begins in the Core and this CR waits on it.

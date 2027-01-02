[< Roadmap](../index.md)

# CV-021 - Mirror Pocket

**Status:** 🔄 Open, delivering. DS-001 to DS-005 are done and merged into `main` by `978d1a90`, DS-006 by `a9a4abfc` and DS-007 by `ebcb42c4` (all 2027-01-01, `--no-ff`, from `cv-021-mirror-pocket`); DS-007 (cancelling the turn) is done: the Navigator validated it on the phone. DS-008 (a messenger-shaped Pocket) was captured the same day at the Navigator's request, its design accepted with choices a to f, and its three slices built and validated on the phone. DS-009 (the Pocket ships on macOS) was opened and built on 2027-01-01 so that the installed app has the Pocket; the Navigator validated it on the installed macOS build on 2027-01-02 and it is done. DS-010 (the Pocket ships on Windows and Linux) was opened and built on 2027-01-02, after the Navigator reversed the macOS-only rule; it is not released and has not run on either system. Captured 2026-12-31 from the exploration [Mirror Pocket handoff](../../explorations/mirror-pocket-acesso-remoto-ao-nautilus-local-por-uma-tela-de-toque/index.md), confirmed and promoted by the Navigator the same day. DS-001 (the study) and DS-002 (the subject list) are done; DS-002 was validated on the phone. DS-003 (pairing and read-only devices) is done: the guard, the app's side and the phone's side were validated by the Navigator, and the release and platform decisions are recorded. DS-004 (reading a Conversation) is done: the Navigator validated it on the phone. DS-005 (sending a turn) is done: the Navigator validated it on the phone. DS-006 (following the turn) is done: the Navigator validated it on the phone, after the screen was fixed to follow the answer.

## Outcome

A person can reach the Mirror on their own computer from a phone, with the Mirror, the Pi and the Journey files staying on that computer. The phone shows the list of Journeys and personas, reads a Conversation, sends a message, follows a turn while it runs and can cancel it. The desktop app keeps working as it does today; the remote access is a switch that is off by default.

## Why (Navigator, 2026-12-30)

A remote-screen test showed the network is fast and the real cost is operating a desktop interface by touch. The Navigator chose a touch client (a PWA) talking to a small server inside the desktop app, not a hosted version. The name Mirror Pocket was chosen on 2026-12-31; the desktop app stays Nautilus.

## Decisions (Navigator, 2026-12-30)

| Decision | Reason |
|----------|--------|
| The server lives inside the current app, behind a switch | The turn engine depends on the app's window handle; moving it out would be a rewrite |
| The client is a PWA, not a native app | No store, no subscription, self-updating, three screens |
| The first cut starts from the server, tested with a plain client | The server is what the rest depends on |
| Security is iteration I2, not I1 | Only the Navigator uses I1; the subject list is low sensitivity |
| Every paired device starts read-only | Writing is promoted by a conscious act on the computer |
| Cancelling is included, with one confirmation tap | Long turns need a way out |
| Pairing expires in 30 days; an optional auto-off timer exists, off by default | Limits a forgotten device |
| Sibling of the multi-device programme in the Core Journey | It shares the connection, not the data, and does not depend on its first step |
| Repository artefacts use generic terms only | Public repository; the privacy sweep runs before each commit |

## What Is Known (read from the code, 2026-12-31)

- The turn engine is in Rust, behind `#[tauri::command]` functions; the frontend invokes them from 34 files.
- Turn settlement (journal transitions, saving the Conversation projection, delivery to the Mirror) is driven by the frontend: `turnJournal.ts`, `turnFinalizationCoordinator.ts`, and `App.tsx`. A server that calls `start_pi_invocation` alone would leave a turn unsettled.
- `start_pi_invocation`, `cancel_pi_invocation` and `release_pi_invocation_lease` are called from `src/agent/piProcessStream.ts`.
- Process events leave Rust under the name `nautilus-pi-process` (`PI_PROCESS_EVENT`, `src-tauri/src/main.rs`).
- `RuntimeChannel::Development` in `src-tauri/src/runtime_channel.rs` is the channel where the server may start in I1.
- `tokio`, `hyper` and `tower` are in `src-tauri/Cargo.lock`; `axum` is not, and would be added.

## What Is Not Known (the study answers these)

1. Can the server make the window send a message to a given subject without switching the selected subject?
2. Do persona Conversations use the same read and turn commands as Journey Conversations?
3. Does the window keep conducting a turn when it is hidden, minimised, behind other windows or the screen is off? macOS may suspend its JavaScript.
4. Can the server observe `nautilus-pi-process` events of a turn started in the window, to relay them in I5?
5. Can the read commands be called without the window, with enough data for the two read routes?
6. Does `axum` run on `tauri::async_runtime` without conflict?

If question 3 fails and has no cheap fix, the plan stops before I1 and the Navigator decides.

## Not in This Capability

Attachments, steering, creating, renaming or deleting a Journey or persona, settings, provider login, altitudes, canvas, side panels, file browsing, the mode of a turn, and any access to files or commands on the machine. The API has no route beyond those in the handoff.

## Delivery Stories

| Code | Story | Outcome | Status |
|------|-------|---------|--------|
| [CV-021.DS-001](ds-001-study-the-engine-from-outside/index.md) | Study the Engine From Outside | A throwaway note answers the six questions, with evidence, and recommends how writes reach the window | ✅ Done |
| [CV-021.DS-002](ds-002-the-subject-list/index.md) | The Subject List | On the development channel, with a test home, the phone opens the client and sees the Journeys and personas, with running ones marked | ✅ Done |
| [CV-021.DS-003](ds-003-pairing-and-read-only-devices/index.md) | Pairing and Read-Only Devices | A switch, a one-time code, a token, a device list with revocation, host and origin checks | ✅ Done |
| [CV-021.DS-004](ds-004-read-a-conversation/index.md) | Read a Conversation | The phone shows a subject's own Conversation from its end, a page at a time: the same requests and final answers as the window | ✅ Done |
| [CV-021.DS-005](ds-005-send-a-turn/index.md) | Send a Turn | A write device sends a message; the turn runs and settles in the window; a repeated id produces one turn; a busy subject keeps the text | ✅ Done |
| [CV-021.DS-006](ds-006-follow-the-turn/index.md) | Follow the Turn | The text appears while the turn runs, and a dropped connection resumes without duplicating text | ✅ Done |
| [CV-021.DS-007](ds-007-cancel-the-turn/index.md) | Cancel the Turn | A write device stops the subject's running turn through the same native path as the window's Stop, which records the interrupted state | ✅ Done |
| [CV-021.DS-008](ds-008-a-messenger-shaped-pocket/index.md) | A Messenger-Shaped Pocket | The phone opens on the subjects used most recently, with picture, name and the phrase of the last turn, reaches Activity, Journeys and Personas from a bottom bar, and shows a Conversation as a chat with the person's and the persona's pictures | ✅ Done |
| [CV-021.DS-009](ds-009-the-pocket-ships-on-macos/index.md) | The Pocket Ships on macOS | The installed macOS app carries the Door, its tab and the phone's pages; Windows and Linux carried none of them until DS-010 | ✅ Done, validated on the installed macOS build 2027-01-02 |
| [CV-021.DS-010](ds-010-the-pocket-ships-on-windows-and-linux/index.md) | The Pocket Ships on Windows and Linux | The installed Windows and Linux apps carry the Door, its tab and the phone's pages, as the macOS app does | 🔄 built, awaiting a release and a run on each system |

## Open Risks

| Risk | Since | What would settle it |
|------|-------|----------------------|
| A turn that runs more than five minutes with the window hidden may be suspended by macOS. The study measured only five minutes (hidden, minimized and screen off all settled the turn within about 40 seconds of the Pi answer). | 2026-12-31 (DS-001) | One turn of 15 to 20 minutes with the window hidden and the Mac kept awake, read with `ds-001-study-the-engine-from-outside/probe/hidden-window-probe.mjs`. Not to be measured (the Navigator, 2026-12-31): DS-005 and DS-006 defend instead, with an honest state on the phone, the message recorded before it is relayed and `backgroundThrottling` as the lever. The Pocket is macOS-only in its first version. |

## Done Condition

The Navigator uses the phone, on a test home first and then on the Navigator's home, to read, send and follow a turn that settles in the window, and cancels one; I2 is validated before any Conversation is read through the server, and no build of the user channel listens before I2. Each release is a separate act of the Navigator.

## Branch and Worktree

Branch `cv-021-mirror-pocket`, cut from `origin/main`, worktree under `~/.cache/worktrees/cv-021-mirror-pocket`. The exploration folder is carried on this branch because it is not yet on `origin/main`.

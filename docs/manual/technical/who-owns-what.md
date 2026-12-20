---
covers:
  - mirror-host/host.mjs
  - mirror-host/pin.json
  - src-tauri/src/mirror_host_bridge.rs
  - src-tauri/src/mirror_learning.rs
  - src-tauri/src/journey_briefing.rs
  - src-tauri/src/runtime_channel.rs
  - src-tauri/src/pi_install.rs
  - src-tauri/src/pi_auth.rs
  - src-tauri/src/anthropic_provider.rs
  - src-tauri/src/voice_transcription.rs
  - AGENTS.md
---

<!-- Claims that rest on a document alone: that a change the app needs from the Mirror Core is made in the Core's own repository and reaches the
     app through a new pin (AGENTS.md, "Mirror Desktop Repository Instructions"); the code only shows the pin. Everything else was read in the files
     above on 2026-12-20. This page is where the manual's Core boundary lives; the Core itself is documented by the Mirror project. -->

# Who Owns What

[What the App Does and What the Core Does](../guide/what-the-app-and-the-core-do.md) says in a paragraph who owns what. This page gives
the seams: what the app asks of each part, how, and where each part's version is fixed. The rule that runs through all of it is that the
app asks and never reaches in: each part is used through a door it has, and what lies behind the door is that part's own.

## The Mirror Core

The Core is the `mirror-mind` library, and the app talks to it only through the Mirror host, in calls the host names and nothing else.
The calls fall in a few groups: marking, creating and adopting a Mirror home; Conversations (ensure, append messages, rename, delete behind
a backup, list, inspect); the Journey tree and Journey administration; personas; Mirror's context for a turn; and the learning from idle
Conversations. The app asks, the Core answers or refuses, and a refusal is an answer: the host keeps serving.

A few things the app does around it, and not in it. It reads a Journey's briefing through the Core, and writes one through the `mirror`
command the embedded package ships, run with the app's own Node on the bound home only, then reads it back to check the write. It runs a
learning pass over idle Conversations in a second host, a minute after launch and every ten minutes while no turn runs, so a turn's context
never waits behind it. And it keeps its own cache of the Journey registry, which a launch does not refresh.

The host and the Core agree on versions at the start: the host's first line names the protocol and the Desktop API version it speaks
(1 today), and the app refuses a host that does not match. A call the pinned Core does not have yet is refused by name, so an older Core
shows what it lacks instead of failing in the middle of something. The pin is `mirror-host/pin.json`. A change the app needs from the Core
is made in the Core and reaches the app by a new pin, never by a patch inside the app.

## Pi

Pi, `@earendil-works/pi-coding-agent`, owns the agent: the session file of a Conversation, the compaction of it, how much context is in
use, the list of models and the sign-in to each provider, which it keeps in `~/.pi/agent`. The app asks in four ways: it installs Pi from
the npm registry against the pinned lockfile, without running any package script; it starts a run in RPC mode and sends the prompt as a
command; it asks for the models, for the context in use and for a compaction; and it runs Pi's own sign-in through a small helper and opens
the sign-in address, and never reads, keeps or logs a credential. Each run starts with Pi's own discovery of extensions switched off and
the ones the app wants named one by one, and with the Mirror home the app is bound to set in the environment, so a `mirror` command the
agent runs reaches the same home as the app and not another.

## The Claude provider

Reaching Claude is part of what the app promises, so it does not borrow the person's own bridge. It carries the source of its own fork of
`pi-claude-bridge` (0.9.3) and, when someone presses **Connect**, installs it next to Claude Code from the registry into its own folder
in the app data, and accepts the folder only when the install receipt agrees with the pin. When an update changes the pin, the next turn
on Claude waits for the provider to be brought up to it. The sign-in itself is Claude Code's.

## The voice component

Voice dictation is an optional `whisper.cpp` program the app downloads, checks and keeps in its own data folder, and removes on request.
It has its own manifest on the update host (`updates.mirrormind.sh`), apart from the app's updates. The window never passes it a path or an
argument: it sends a bounded recording and receives text, and the audio lives in one temporary file deleted on every path. It touches
neither the Core nor Pi.

## What this gives a reader

Each part can be replaced or fixed in its own place: a Core fix is a new pin, a Pi version is a line in the same file, a voice model is a
new manifest. And what the app keeps for itself is small to name: the window, the ledger of each Conversation, the journal and the outbox of
a turn (see [Where a Turn Goes](where-a-turn-goes.md)), a Journey's appearance and files, the updater and the installs. For how the Core
itself works, the Mirror project's own documentation is at <https://github.com/mirror-mind-ai/mirror>.

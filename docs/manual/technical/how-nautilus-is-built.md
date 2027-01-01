---
covers:
  - package.json
  - src-tauri/Cargo.toml
  - src-tauri/tauri.conf.json
  - src-tauri/src/runtime_channel.rs
  - src-tauri/src/pocket_door.rs
  - src-tauri/src/mirror_host.rs
  - src-tauri/src/pi_install.rs
  - src-tauri/src/openrouter_key.rs
  - mirror-host/host.mjs
  - mirror-host/pin.json
  - scripts/mirror_desktop_channel.mjs
  - docs/architecture/app-architecture.md
---

<!-- Claims that rest on a document alone: none. The sizes were counted in the source on 2026-12-20 (production Rust without its tests, the
     TypeScript and CSS of each folder) and are given as round numbers. The record's phrase "the native shell is thin" is not repeated: the
     Rust side is about as large as half the frontend, so this page says what it does and what it leaves out. -->

# How Nautilus Is Built

This page is for someone curious about how the app is made, or about to change it. It gives the shape in a few minutes and points to
the builders' record, [the app's architecture](../../architecture/app-architecture.md), for the detail and the history.

## Three programs in one app

Nautilus is a Tauri 2 desktop app, and when it runs it is three programs that talk to each other:

```text
 the window       React and TypeScript, drawn by the system's web view
      │  Tauri commands (more than a hundred, called from about forty files)
 the native side  Rust: the one process that owns the others, and the operating system
      │  one JSON object per line, on stdio
 the Mirror host  Node, running the Mirror Core's library
```

Pi, the agent, is a fourth process the native side starts for a turn, and it comes up again below and in the next pages.

**The window** is a React 19 app written in TypeScript and built by Vite into `dist/`. It is the larger half of the code, and it is
split by what a file knows:

- `src/app/` is the screens and their parts (about 32,000 lines of React);
- `src/domain/` is what the screens know without a screen: Conversations, Journeys, compaction chapters, composer drafts, the Field (about
  14,000 lines of plain TypeScript, the part most tested);
- `src/agent/` reads what Pi sends back and turns it into something the screens show (about 1,800 lines);
- `src/styles/` is the CSS, and `src/tests/` is the Vitest suite.

**The native side** is `src-tauri/`, about 23,000 lines of Rust without its tests. Calling it a thin shell would undersell it: it is the
part that touches the machine. It starts and stops Pi and the Mirror host, keeps the registry of live Pi processes and the record of each
turn, holds the update check, the OpenRouter key (in an owner-only file), the clipboard and the voice component, and reads and writes the files an app may not
leave to a web view. What it does not hold is what a Journey or a Conversation means: that comes from the Core, and the window shows it.

**The Mirror host** is `mirror-host/host.mjs`, a small Node program (the app carries Node 24.22.2) that loads the Mirror Core as a
library and answers the native side's requests, one JSON object per line. The native side starts it with an empty environment, so nothing
of the shell that launched the app reaches the Core, and in its own process group. The host's first line is a handshake naming the
versions it expects. Every request has a deadline; one that passes it kills the host, and the next request starts a new one, with the
restarts bounded. The host opens only a Mirror home the app itself marked, so a home it did not make or adopt is refused.

## What the app carries and what it fetches

The bundle carries the window, the native program, Node, the Mirror Core and the host, all pinned in `mirror-host/pin.json`: the Core
is `mirror-mind` 0.45.0-next.1, a published preview, packed in `vendor/mirror-host/`. Two things come later, on the person's machine,
from the npm registry and checked against the pin: Pi (`@earendil-works/pi-coding-agent` 1.4.0), installed the first time the app needs
it, and the Claude provider (a copy of `pi-claude-bridge` 0.9.3 the app carries, plus Claude Code, installed when someone presses
**Connect**). The manual's guide says what leaves the computer; this page only says why those two are not in the bundle.

## Three channels from one source

The same source builds three apps, chosen when the Rust is compiled:

- **user,** the default: *Nautilus for Mirror*, identifier `ai.mirrormind.nautilus`, the only one that checks for updates;
- **development,** with the Cargo feature `development-channel`: *Nautilus for Mirror Dev*, identifier `ai.mirrormind.nautilus.dev`, its
  own data folder, so work on the app never touches the installed one; it alone has the Mirror Pocket's Door (`src-tauri/src/pocket_door.rs`),
  a small HTTP server on `127.0.0.1:47615`, closed until Settings › Pocket opens it, which a phone reads through a private network;
- **evaluation,** with `evaluation-channel`: *Nautilus for Mirror Eval*, which shares the user app's identifier and data, and for that
  reason refuses to open while the user app is running (a check made on macOS).

`scripts/mirror_desktop_channel.mjs` is how each is run or built (`npm run tauri:dev` is the development one); the setup guide,
[the development environment](../../development/environment-setup.md), has the steps.

## Where to read next

The next page follows one message through these programs, and the one after says who owns what. For the reasons behind the decisions, the
record has [the local process boundary](../../architecture/pi-local-process-boundary.md) between the app and Pi.

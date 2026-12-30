[< RS036](index.md)

# CR412: Send Pi Slash Commands Without the Journey Header

**Status:** captured 2026-12-22; read in the code 2026-12-30; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.
**Moved:** to RS036 on 2026-12-30 by the Navigator; it was in RS039. What it asks for is what a turn loads from the person's Pi and what Pi does with a command, more than the keyboard of the composer.

## Friction

A message that starts with a command registered by a Pi extension (such as /name) does not run in Nautilus: the app puts its "Journey authority" header in front of it, so Pi does not see a command. The person uses extensions to open the last answer in HTML and to comment on parts of a message, and avoids skills to save tokens.

## Read Before Capturing (2026-12-22), Not Run

The header is added by the app before the message goes to the Pi host (see the Journey authority block of every turn). Whether Pi recognises a command only at the start of the message was not verified in this build. Not run.

## Read in the Code (2026-12-30), Not Run

Read in the app and in the Pi 1.4.0 the app installs. Nothing was run, and no extension of the person was tried.

- **The person's extensions are loaded.** A mediated turn stops Pi's discovery (`--no-extensions`) and names the global ones back: the packages of `~/.pi/agent/settings.json` and the files of `~/.pi/agent/extensions/`, except `mirror-logger` and the packages the app replaces (`src-tauri/src/pi_global_extensions.rs`). What is missing is the command, not the extension.
- **Why the command does not run.** Pi runs an extension command only when the message starts with `/` (`core/agent-session.js`, `prompt()` then `_tryExecuteExtensionCommand`). The app puts the Journey authority block in front of every message (`src/agent/piProcessStream.ts`), so the first character is never `/`. That answers the first "Verify" item below: yes, only at the start. There is a precedent for a message that begins with a command: the synthesis intents start with `/skill:ext-nautilus-synthesis` (same file).
- **Taking the header off is not enough.** Two more things are in the way.
  - **The turn would not end.** A handled command answers the prompt with `disposition: "handled"` and starts no agent run, so Pi never emits `agent_settled`. The app ends a turn on `agent_settled` or on the process exiting (`src-tauri/src/main.rs`, the loop after the prompt is sent), and a turn with no assistant answer is classed as a failure. A `handled` answer has to become a legitimate end of turn with no answer.
  - **A dialog would hang.** An extension that asks with `select`, `confirm` or `input` makes Pi send an `extension_ui_request` and wait. The app reads only a `notify` that begins `MCP ` and the usage limits `setStatus`, and drops the rest (`piProcessStream.ts`). Those requests have to be cancelled or drawn, and the `notify` of any extension shown.
- **A limit that is Pi's.** In RPC mode Pi ignores what needs the terminal UI: widgets built by a function, a custom footer, header or editor. An extension that writes an HTML file and opens it should work; one that draws in the terminal will not.
- **Steering** already refuses a text that starts with `/` (`src-tauri/src/pi_rpc.rs`, `validate_steering_text`); a raw command sent while a turn runs is a separate case.

## Still Not Known

Whether the two extensions of the user's report (open the last answer as HTML; comment on parts of a message) work in RPC mode: they have to be tried with the user's own copies. Whether the Navigator wants a warning or a refusal for a command sent without the context (below).

## What Is Wanted

A message starting with `/` is sent as typed, without the header, and runs as a command. The trade-off is named: that turn does not carry the Journey's context. The app tells the person so when it sends a raw command.

## Verify Before Building

Whether Pi 1.4.0 runs an extension command only when it is the first thing in the message. Whether a raw command can carry the Journey id another way. Whether the Navigator wants the warning, or a refusal, for a command sent without the context.

## Acceptance

A message starting with `/name` reaches Pi as typed and the extension runs; a normal message still gets the header; the warning shows for a raw command.

## Falsifier

A registered command still shows the header, or a message that is not a command loses the header.

## Not Done

- Everything: nothing is built.

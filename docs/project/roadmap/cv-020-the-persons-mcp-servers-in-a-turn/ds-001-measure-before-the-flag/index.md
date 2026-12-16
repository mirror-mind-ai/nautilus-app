[< CV-020](../index.md)

# CV-020.DS-001 - Measure Before the Flag

**Status:** ✅ Done. Measured on macOS on 2026-12-08 and accepted by the Navigator the same day ("aceito a DS-001").
Questions 6 (the app's surface) and 7 (Windows, Linux) were left open and carried to DS-003 and DS-002.

## Outcome

Before any code changes, the app's own Pi answers, in a throwaway home and a temporary folder, the questions that
decide DS-002. Nothing touches the person's `~/.pi/agent` or a Mirror home.

## Questions

1. **Which flags load MCP and make its tools reachable.** The mediated turn's flags with and without
   `--extension builtin:mcp`, with `builtin:codemode` and `builtin:tool-search`, and with a server whose exposure is
   `direct`. Seen through Pi's RPC (`get_state`, `/mcp`) and the server's own log of `initialize` and `tools/list`.
2. **A project file under `--no-approve`.** A `.pi/mcp.json` in the working folder must start no server.
3. **Start cost** with zero, one and three servers.
4. **A failing server:** a command that does not exist, and one that exits at once. Pi still answers RPC.
5. **The app's `PATH`:** a server whose command is found only through it.
6. **A tool call through a model** and what the app shows of it: needs a real provider, so it waits for DS-002's
   dev build unless a provider-free way is found.
7. Windows and Linux: not measured here; named for DS-002's CI.

## Method

The Pi installed by the production app (`pi-1.4.0-d36b5fc72875` under the app's data folder, the version pinned in
`mirror-host/pin.json`), run with the app's own Node, under `env -i` with a throwaway `HOME` and `TMPDIR`, in RPC mode.
The test server is a small stdio MCP server written for the measurement that logs every request to a file.

The scripts are kept in [measurement/](measurement/): `server.mjs` (the MCP server; a fourth argument `exit` makes it
quit at once), `run.mjs` (spawns Pi in RPC mode, asks `get_state`, `get_commands` and `/mcp`), `faux.mjs` (a fake
OpenAI chat-completions endpoint that answers the first request with a `codemode` call and logs every request) and
`turn.mjs` (sends one prompt and prints the tool and UI events). The fake endpoint was declared as a provider in the
throwaway home's `models.json`; no real model was called.

## Results (macOS, Pi 1.4.0, 2026-12-08)

"D flags" below are `--no-approve --no-extensions --extension builtin:mcp --extension builtin:codemode --extension
builtin:tool-search`. A server "starts" when its log shows `initialize` and `tools/list`.

### 1. Which flags load MCP and make its tools reachable

| Flags | Server starts | `/mcp` | What Pi says |
|-------|---------------|--------|--------------|
| Pi's default | yes | yes | `probe: connected, 1 tools (codemode)` |
| Today's mediated turn: `--no-approve --no-extensions` | **no** | no | (no command) |
| `… --extension builtin:mcp` | yes | yes | **"MCP tools are only reachable from the codemode or tool_search tool, but neither is active; they cannot be called."** |
| `… builtin:mcp builtin:tool-search` | yes | yes | the same warning (the server's default exposure is `codemode`) |
| `… builtin:mcp builtin:codemode` | yes | yes | connected, no warning |
| D flags | yes | yes | connected, no warning |
| Pi's default with `--no-mcp` | no | no | — |

**The request's one flag is not enough.** `builtin:mcp` alone starts the servers and leaves their tools unreachable.
A turn needs `builtin:codemode` for the default exposure, and `builtin:tool-search` for servers set to `deferred`.

**End to end, through the fake model, with the D flags:** the model's `codemode` call ran the script
`return await tools.mcp__probe__echo({text:"hi"})`, the server logged `tools/call echo`, and the turn ended. Pi's RPC
stream carries two tool executions: `codemode` (`toolCallId` `call_1`) and, inside it, `mcp__probe__echo`
(`toolCallId` `call_1/1`, with `parentToolCallId` `call_1`), each with its own start and end.

**With no `mcp.json`, the D flags change nothing.** The first model request is the same as today's: the tools
`read, bash, edit, write`, 2,948 characters of system prompt, no `codemode`. Pi activates `codemode` only when a
server connects.

### 2. A project file cannot add a server, and `--no-approve` is what stops it

A `.pi/mcp.json` in the working folder named a server `proj` and switched off the person's `probe`
(`"enabled": false`).

| Trust | Flags | `proj` starts | `probe` switched off by the project |
|-------|-------|---------------|-------------------------------------|
| none saved | D flags (with `--no-approve`) | no | no |
| none saved | D flags without `--no-approve` | no (RPC does not ask) | no |
| none saved | D flags with `--approve` | yes | yes |
| **a parent folder trusted in `trust.json`** | D flags | **no** | no |
| **a parent folder trusted in `trust.json`** | D flags without `--no-approve` | **yes** | — |
| the folder itself trusted in `trust.json` | D flags | no | no |

`--no-approve` holds against trust already saved, the folder's own or a parent's. Without it, a trusted parent is
enough for a project to start a server. That matters on a real machine: a person's `trust.json` can trust their
whole home folder, and every Journey folder sits under it. **`--no-approve` must stay beside the MCP flags, by test.**

### 3. Start cost

Five runs each, a local stdio server written in Node:

| Configuration | First RPC answer (ms) | All servers listed their tools (ms after spawn) |
|---------------|------------------------|-----------------------------------------------|
| Today's flags, no `mcp.json` | 548 to 563 | — |
| D flags, no `mcp.json` | 551 to 585 | — |
| D flags, one server | 559 to 584 | 654 to 673 |
| D flags, three servers | 570 to 578 | 672 to 683 |

Servers connect in the background and do not hold the start. A first prompt waits (up to 10 s, from Pi's
documentation) only for servers whose tools are `direct`. A server started by `npx` or `uvx` will be slower than
these; that was not measured.

**Context cost.** With one server the first request grows from about 1,450 to about 2,040 tokens (characters / 4):
the `codemode` tool's declaration (tool schemas from 2,841 to 4,850 characters) and an `<mcp_servers>` section in the
system prompt that names each server in one line (about 10 tokens per server; three servers, 2,047). Not measured:
the same with the person's global extensions loaded. The `codemode` description lists the other declared tools'
declarations up to a budget of 3,000 estimated tokens (Pi's `docs/codemode.md`), so a turn with many extension
tools may pay more.

### 4. A failing server

One `mcp.json` with a missing command, a server that exits at once, a URL that is not a URL, and a good server:
the good one connected and Pi answered RPC as usual. Pi sent one notification:

```
MCP servers need attention:
  config: …/mcp.json: server "bad-json": url must be an http or https URL
  missing: failed: spawn /nonexistent/mcp-server ENOENT
  quits: failed: MCP connection closed
Run /mcp to fix.
```

It arrives as an RPC `extension_ui_request` with `method: "notify"`. **The app drops it today:** the event mapping in
`src/agent/piProcessStream.ts` has no case for `extension_ui_request` and returns nothing. A person would never see
that a server failed. "Run /mcp to fix" also points at a command the app does not offer.

### 5. The app's `PATH` and the server's environment

A stdio server inherits Pi's `PATH`, `HOME` and working folder (the server's log showed the Pi process's values and
the session's folder). In the app, `PATH` is `runtime_search_directories`. On this Mac `npx`, `uvx`, `uv` and `node`
are in `/usr/local/bin`, which is on that list. Whether a Homebrew-on-Apple-Silicon or a version-manager install is
found is read from the list, not measured.

On Windows (measured 2026-12-09 in Windows Sandbox on v0.4.0-alpha.40, a test server reached five ways): a bare
command starts from `%APPDATA%\npm`, `~\.local\bin` (the uv installer's `uvx`) and `~\.pi\agent\bin`, as an `.exe` or
a `.cmd`; a command named by its full path starts from anywhere. `npx` from the Node.js installer did not start:
`%ProgramFiles%\nodejs` was not on the list, nor was `%LOCALAPPDATA%\Microsoft\WinGet\Links` (winget's `uvx`), and the
person's own `PATH` never reaches a turn. Both folders are now on the list, after the embedded Node, so a turn's `node`
is still the embedded one.

### Found on the way: the person's own switch

`~/.pi/agent/settings.json` with `"extensions": ["-builtin:mcp"]` is how a person turns MCP off in Pi. Pi on its own
honours it (no server starts, no `/mcp`). **With the D flags, the server starts anyway:** an explicit `--extension
builtin:mcp` overrides the person's switch. A server with `"enabled": false` in `mcp.json` stays off under the D
flags.

On Windows (measured 2026-12-09 on v0.4.0-alpha.40): a `settings.json` saved with a UTF-8 byte order mark, as Windows
PowerShell 5's `Set-Content -Encoding UTF8` writes it, was taken as unreadable. No MCP server started and no package
extension loaded, the turn answered as usual, and the note saying so went to the turn's stderr, which the
conversation does not show. Pi reads its own files past the mark (`mcp.json` included); the app now does too.

### 6 and 7. Not measured

What the live view and the Activity show for a `codemode` call that holds an MCP call (the RPC shape is known,
above); Windows and Linux.

## What the Measurement Changes in DS-002

- The flags are the three built-ins, not one: `builtin:mcp`, `builtin:codemode`, `builtin:tool-search`.
- They can be passed to every mediated turn: with no `mcp.json` nothing changes in the request.
- The person's `-builtin:…` entries in their user `settings.json` are read and honoured: what they switched off stays
  off.
- A test keeps `--no-approve` beside them; compaction, title and settings runs stay without them.

And in DS-003: map Pi's `notify` to a note on the turn, and show a `codemode` call with its nested MCP call.

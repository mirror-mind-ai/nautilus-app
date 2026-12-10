[< RS016](index.md)

# CR360: Carry Pi's MCP Servers into a Turn

**Status:** promoted 2026-12-08 to [CV-020](../../roadmap/cv-020-the-persons-mcp-servers-in-a-turn/index.md), at the Navigator's word: "Vamos fazer via CV, ao invés de CR. As decisões são: global, só turnos mediados, meça primeiro." The work continues there
**Driver:** Navigator
**Requested:** on 2026-12-08, in this Journey: "Evaluate this request and prepare a CR for us to implement", with a request written in another Journey (a draft, not yet sent): that a Nautilus turn load Pi's built-in MCP and read the servers from `~/.pi/agent/mcp.json`, so that a Journey can use external tools (the first is a calendar, reading and creating events).

## Friction

**Said by the request, not reproduced here.** Run in a temporary folder with Pi 1.4.0 in `rpc` mode and a test server, it found: by default the server starts and `/mcp` exists; with `--no-extensions` it does not and `/mcp` does not exist; with `--no-extensions --extension builtin:mcp` it starts and `/mcp` exists; with `--no-mcp` it does not start. That measurement is the request's, and this CR relies on it without having repeated it.

**Read from the code (2026-12-08).**

- `mediated_turn_flags` (`src-tauri/src/main.rs`) is where a Mirror-mediated turn gets `--no-approve --no-extensions` and then one `--extension <entry>` per global extension. Nothing names `builtin:mcp`; `grep` finds no use of it in `src-tauri`, `mirror-host` or `scripts`. So the request's reading of the binary holds: the turn switches off the very thing that would load MCP.
- The extensions named come from `RuntimeChannelProfile::pi_extensions` (`src-tauri/src/runtime_channel.rs`), which reads the person's global Pi extensions under `.pi/agent` (Mirror's package and conversation writers refused, the app's own Anthropic provider first). That is the app's rule today: a person's global Pi setup carries into a turn, a project's does not (`--no-approve`, CR176).
- Other Pi invocations build their own flags: manual compaction (`manual_compaction_args`, with its own `--no-extensions`), the title run (`--no-tools --no-extensions`), and `agent_settings.rs`. MCP matters to a turn; it would be noise, and a start cost, in those.
- The embedded Pi is pinned at 1.4.0 (`mirror-host/pin.json`), the version the request tested.

**Not established.** Which folder `.pi/agent` is read from in a turn (the person's own home, or another), whether Pi's MCP also reads a project file in the Journey's folder and whether `--no-approve` stops it, and what a turn's start costs with servers.

## Evaluation

It is a **capability**, not a point adjustment: a new way for a turn to reach outside the app, with a security edge and decisions that are the Navigator's. The change that switches it on is one flag in one function; what makes it safe to ship is not.

- **It fits the app's rule for global setup.** The person's `~/.pi/agent/mcp.json` is a global file the person wrote, like the global extensions already honoured. It does not fit a project file: a Journey's folder can hold files the person did not write, which is why `--no-approve` exists.
- **A server is a process started on the person's machine** from a command in a file, with that file's environment. Starting it at every turn costs time and may fail; a failing server must not fail the turn.
- **The app runs Pi with its own `PATH`.** Servers that start through `npx` or `uvx` need those tools found; the isolated search path (`runtime_search_directories`) may not have them. Read from the code, not measured.
- **The tools join the turn's context and its stream.** Their schemas cost tokens at every turn, and `mcp__<server>__<tool>` calls appear in the live view and the Activity: how the app shows an unknown tool name was not looked at.
- **Authorization of a calendar** is the server's, in a browser; not the app's.

## Decisions for the Navigator

1. **Scope.** Recommended: global, as the global extensions are: whatever is in the person's own `mcp.json` loads in every mediated turn. Alternative: per Journey, which needs a place to say it (the Journey's settings) and the way two files meet.
2. **Which invocations.** Recommended: mediated turns only; not compaction, title or the other Pi runs.
3. **Whether to measure first.** Recommended: yes, as CR176 did, in a sandbox, before anything is built.

## What would be planned (after the decisions)

1. **Measure, in a throwaway home and a temporary folder, with the app's own Pi:** (a) with `--no-approve`, does a project MCP file in the Journey's folder load; (b) start cost with zero, one and three servers; (c) a server whose command is missing, or that exits: the turn still runs and says so once; (d) a server started through `npx`/`uvx` under the app's `PATH`; (e) what the live view and Activity show for an `mcp__…` call; (f) the same on Windows and Linux.
2. **Test first (Rust):** `mediated_turn_flags` names `builtin:mcp`; the compaction, title and settings invocations do not; a project file is never named.
3. **Build** the flag, and a note on the turn when a server fails to start.
4. **Document** what is loaded, from where and what is not, in the guide for people who bring their own Pi setup.

## Not Done

Nothing built or measured. The calendar server itself, its authorization and any Journey-level switch are outside this CR.

## Falsifier

If the measurement shows that `--no-approve` does not stop a project's MCP file from loading, the flag is not shipped as is: the CR becomes the work of keeping project files out first.

[< CV-020](../index.md)

# CV-020.DS-001 - Measure Before the Flag

**Status:** 🔵 In progress. Pulled on 2026-12-08 by the Navigator ("meça primeiro").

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

## Results

Not yet measured.

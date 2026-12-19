[< Roadmap](../index.md)

# CV-020 - The Person's MCP Servers in a Turn

**Status:** ✅ Done 2026-12-19, the Navigator's word: the Done Condition was met in alpha.39. Captured on 2026-12-08 from [CR360](../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr360-carry-pis-mcp-servers-into-a-turn.md),
which the Navigator moved here ("Vamos fazer via CV, ao invés de CR"), with the three decisions below. DS-001, the
measurement, is Done (accepted 2026-12-08); DS-002 is Done (merged into `main` as `83375fbb`, 2026-12-08); DS-003, reduced by the Navigator the same day, is Done (merged as `8837644b`). DS-004 is next.

## Outcome

A person who has written MCP servers in their own Pi configuration (`~/.pi/agent/mcp.json`) finds those servers'
tools in a Nautilus turn, as they are in Pi on its own, and a server that does not start never takes a turn down
with it. Nothing a Journey's folder holds can add a server.

## Why (Navigator, 2026-12-08)

A request written in another Journey asks that a Journey be able to use external tools, the first being a calendar
(reading and creating events). Pi 1.4.0, which the app embeds, has MCP built in; the app's mediated turn switches it
off with `--no-extensions` and never names it back.

## Decisions (Navigator, 2026-12-08)

| Decision | Reason |
|----------|--------|
| Global: the servers of the person's own `~/.pi/agent/mcp.json` load in every mediated turn | It is the rule the app already follows for the person's global Pi extensions |
| Mediated turns only; not compaction, titles or the other Pi runs | A server is a process and a start cost; those runs call no tools |
| Measure first, in a sandbox, before anything is built | As CR176 did: changing what a turn loads changes what it may run |

## What Is Known (read from the code and from Pi's own documentation, 2026-12-08)

- `mediated_turn_flags` (`src-tauri/src/main.rs`) gives a mediated turn `--no-approve --no-extensions` and then one
  `--extension` per global extension; nothing names a built-in.
- Pi 1.4.0 has four built-in extensions (`dist/extensions/index.js`): `llama.cpp`, `codemode`, `tool-search` and
  `mcp`. `--no-extensions` turns them all off, not only `mcp`.
- Pi's `docs/mcp.md`: the user file is `~/.pi/agent/mcp.json`; a project's `.pi/mcp.json` is read **only after
  project trust**. A server's default exposure is `codemode`: its tools are not declared to the model but called
  from `codemode` scripts; `deferred` needs `tool_search`; only `direct` declares a tool like a built-in one. So
  naming `builtin:mcp` alone may leave the tools unreachable.
- An installed extension that registers `/mcp` replaces the built-in support. Pi writes `~/.pi/agent/mcp.log` and,
  for OAuth servers, `~/.pi/agent/mcp-auth.json`.
- A turn's `HOME` is the person's; its `PATH` is the app's own search list (`runtime_search_directories`), which
  holds `/usr/local/bin`, `/opt/homebrew/bin` and the usual version managers' shims.

## Not in This Capability

A per-Journey switch or configuration; a server's own authorization (a browser sign-in is the server's and Pi's);
any calendar server; a special chat surface for MCP use (decided out on 2026-12-08, to be reconsidered when a real server is in use); a settings screen to edit `mcp.json`; MCP in compaction, titles or other Pi runs.

## Delivery Stories

| Code | Story | Outcome | Status |
|------|-------|---------|--------|
| [CV-020.DS-001](ds-001-measure-before-the-flag/index.md) | Measure Before the Flag | The app's own Pi, in a throwaway home, answers what each flag set loads, whether a project file can add a server under `--no-approve`, what a start costs and what a failing server does | ✅ Done |
| [CV-020.DS-002](ds-002-a-turn-loads-the-persons-servers/index.md) | A Turn Loads the Person's Servers | The mediated turn names `builtin:mcp`, `builtin:codemode` and `builtin:tool-search` beside `--no-approve`, leaves out the ones the person switched off in their own settings, and only the mediated turn does, by test | ✅ Done |
| [CV-020.DS-003](ds-003-a-failed-server-is-said/index.md) | A Failed Server Is Said | Pi's notice that an MCP server failed, which the app drops today, is said on the turn, and the format of a call nested in `codemode` is pinned by a test | ✅ Done |
| CV-020.DS-004 | Say What Is Loaded | The guide for people who bring their own Pi setup says what is loaded, from where, and what is not | ➡️ Became [CR383](../../refinement/rs036-journey-and-pi-setup-improvements/cr383-say-what-the-turn-loads-from-the-persons-pi.md) on 2026-12-19 |

DS-004 is named, not planned. DS-001's measurement already changed DS-002 (three built-ins, the person's switch honoured) and DS-003 (the dropped notice).

## Done Condition

In the dev app, a test server written in a throwaway `~/.pi/agent/mcp.json` is called by a mediated turn; a server
written in a Journey folder's `.pi/mcp.json` is not started; a server that exits at once leaves the turn running and
says so; compaction and title runs start no server.

## Closure (2026-12-19)

The Navigator closed this capability. DS-001 to DS-003 are done and the Done Condition above was met by alpha.39. DS-004 was not in it and left as [CR383](../../refinement/rs036-journey-and-pi-setup-improvements/cr383-say-what-the-turn-loads-from-the-persons-pi.md).

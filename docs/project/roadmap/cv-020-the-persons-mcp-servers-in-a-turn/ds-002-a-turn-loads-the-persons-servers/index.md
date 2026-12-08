[< CV-020](../index.md)

# CV-020.DS-002 - A Turn Loads the Person's Servers

**Status:** 🔵 In progress. Pulled on 2026-12-08 by the Navigator ("aceito a DS-001, comece a DS-002"). Built on the
branch `cv-020-the-persons-mcp-servers-in-a-turn` (worktree `~/.cache/nautilus-cv020`), cut from `origin/main`.

## Outcome

A mediated turn loads Pi's MCP, as Pi on its own does for the person, and nothing more: the servers of the
person's own `~/.pi/agent/mcp.json` connect and their tools are reachable; a Journey folder's `.pi/mcp.json` stays
out; what the person switched off in their own Pi settings stays off; compaction, titles and the other Pi runs stay
without MCP.

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-020.DS-002.TS-1](cv-020-ds-002-ts-1-the-mediated-turn-names-pis-mcp-built-ins/index.md) | The Mediated Turn Names Pi's MCP Built-ins | Technical Story | `mediated_turn_flags` names `builtin:mcp`, `builtin:codemode` and `builtin:tool-search` beside `--no-approve`, minus those the person's user settings switch off, and no other Pi invocation names them | 🔵 In progress |
| [CV-020.DS-002.US-1](cv-020-ds-002-us-1-a-test-server-called-from-the-dev-app/index.md) | A Test Server Called From the Dev App | User Story | The Navigator calls a test server from a dev-app turn, and sees a project file's server and a switched-off server stay out | 🟡 Candidate |

## Plan (from DS-001's measurement)

**The rule.** For each of `mcp`, `codemode` and `tool-search`, a mediated turn passes `--extension builtin:<name>`
unless the person's user settings (`~/.pi/agent/settings.json`, `extensions`) hold the exact entry
`-builtin:<name>`. That is Pi's own default, and its own switch, made explicit because the turn runs with
`--no-extensions`. Settings that exist and cannot be read load none of the three: the person's switch cannot be
known. `llama.cpp`, the fourth built-in, stays off as today.

**Where.** A function beside the global extensions' resolution (`src-tauri/src/pi_global_extensions.rs`) reads the
switch; `RuntimeChannelProfile` exposes it for the bound person's `.pi/agent`; `mediated_turn_flags` takes the result.
Compaction (`manual_compaction_args`), the title run, session provisioning and the model catalog keep their flags.

**Tests first (Rust), each seen failing:**

1. A mediated turn's flags name the three built-ins, with `--no-approve` and `--no-extensions`.
2. A person's `-builtin:mcp` leaves `builtin:mcp` out and keeps the other two; `-builtin:codemode` likewise.
3. No settings file: the three. Unreadable settings: none, and a note.
4. Compaction's arguments name no built-in, under Mirror mediation or not.

**Not in this story:** Pi's notice of a failed server, still dropped by the app (DS-003); the look of a `codemode`
call in the live view (DS-003); Windows and Linux runs (the CI runs the Rust suite on both; the behaviour of Pi there
is not measured).

## Done Condition

TS-1 built and its tests green in the whole Rust and TypeScript suites; US-1 run by the Navigator in the dev app.

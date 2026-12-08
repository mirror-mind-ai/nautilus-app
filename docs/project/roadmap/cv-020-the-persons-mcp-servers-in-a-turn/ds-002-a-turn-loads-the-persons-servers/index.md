[< CV-020](../index.md)

# CV-020.DS-002 - A Turn Loads the Person's Servers

**Status:** ✅ Done 2026-12-08, accepted by the Navigator ("aceito a DS-002, feche e mescle"); merged into `main` with `--no-ff` as `83375fbb` (code `66872bc5`); no push, release or publication. Pulled on 2026-12-08 by the Navigator ("aceito a DS-001, comece a DS-002"). Built on the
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
| [CV-020.DS-002.US-1](cv-020-ds-002-us-1-a-test-server-called-from-the-dev-app/index.md) | A Test Server Called From the Dev App | User Story | The Navigator calls a test server from a dev-app turn, and sees a project file's server and a switched-off server stay out | ✅ Done (run by the Navigator, steps 1 to 3) |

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

## What Was Built (TS-1, 2026-12-08)

On the branch `cv-020-the-persons-mcp-servers-in-a-turn`, commit `66872bc5`, cut from `origin/main` at `e46109c5`.

- `resolve_mcp_builtins` (`src-tauri/src/pi_global_extensions.rs`) returns `builtin:mcp`, `builtin:codemode` and
  `builtin:tool-search`, minus each one whose exact `-builtin:<name>` is in the user settings' `extensions`; settings
  that exist and cannot be read give none and a note, said on the turn like the global extensions' notes.
- `RuntimeChannelProfile::pi_mcp_builtins` reads them from the bound person's `.pi/agent`.
- `mediated_turn_flags` takes them and names them after the global extensions, beside `--no-approve` and
  `--no-extensions`; the turn is its one caller.

**Tests first.** Five new or changed Rust tests, compiled against empty stubs and seen failing (five failed, the two
already-passing guards passed), then green: the turn's exact flags; the person's switch; no settings; unreadable
settings; one call site for the built-ins, none named by hand, and none in compaction's arguments. Two structural
tests that quote the turn's call were updated (`turn_start_timing.rs`, `mirrorMediatedInvocation.test.ts`).

**Suites, in a clean environment:** Rust 684 passed, 15 ignored, 0 failed; TypeScript 453 files, 3,873 passed,
10 skipped; `npm run build` passes.

**What this does not show:** that a real turn in the app reaches a server. That is US-1. Windows and Linux: the CI
runs the Rust suite there; Pi's behaviour there is not measured.

## Done Condition

TS-1 built and its tests green in the whole Rust and TypeScript suites; US-1 run by the Navigator in the dev app.

## Merge (2026-12-08)

The branch was merged into `main` as `83375fbb`, no conflict. On the merged result, in a clean environment: TypeScript 455 files, 3,875 passed, 10 skipped; Rust 684 passed, 15 ignored, 0 failed; `npm run build` passes. The worktree `~/.cache/nautilus-cv020` and the branch were removed. The test `~/.pi/agent/mcp.json` the dev agent had written was removed at the Navigator's word. No push, release or publication.

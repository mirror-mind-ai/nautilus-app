[< CV-020](../index.md)

# CV-020.DS-003 - A Failed Server Is Said

**Status:** 🔵 In progress. Reduced by the Navigator on 2026-12-08 ("reduza a DS-003 ao aviso de falha e ao teste do
formato"); it was "What the Surface Shows". Built on the branch `cv-020-a-failed-server-is-said`
(worktree `~/.cache/nautilus-cv020`), cut from `origin/main`.

## Outcome

A person whose MCP server did not start is told so on the turn, instead of an agent that merely says it has no such tool.
And the shape in which Pi reports a tool call made inside another (`codemode`) is pinned by a test, so that a change in
Pi cannot break the list of actions without a failing test.

## What the Navigator decided (2026-12-08)

A special chat surface for MCP use is **out**, until a real server (the calendar that began this capability) is in use.
Reason, from the run of DS-002's US-1: the list of actions already shows the `codemode` call, the parameter lookup and the
`mcp__test__echo` call, each with its status, as it shows `bash` or `read`; an MCP-only surface would be an exception in the
layer that translates Pi's events, which moves with each Pi version, and nothing yet says what a person needs to see in a
calendar's result.

## What Is Known (measured in DS-001, 2026-12-08; read from the code)

- Pi sends the failure as an RPC `extension_ui_request` with `method: "notify"` and `notifyType: "warning"`, on its own
  at start, once per Pi process: `MCP servers need attention:` then one line per failed server or config error, then
  `Run /mcp to fix.` The app has no case for `extension_ui_request` in `src/agent/piProcessStream.ts` and drops it.
- The app does not offer `/mcp`, so the last line points at nothing.
- Every turn is a new Pi process, so a broken server would be said at each turn. That is honest, and noisy; the
  alternative (said once per Journey) needs state and is not taken here.
- A tool call inside `codemode` arrives as its own `tool_execution_start`/`end` with `toolCallId` `<parent>/<n>` and
  `parentToolCallId`; the app lists it as one more operation.
- Pi's `notify` is shared by every extension. This story maps only the ones that begin with `MCP `.

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-020.DS-003.TS-1](cv-020-ds-003-ts-1-pis-mcp-warning-reaches-the-actions/index.md) | Pi's MCP Warning Reaches the Actions | Technical Story | The event mapping turns Pi's "MCP servers need attention" notice into a failed action in the turn's list, without the line that points at `/mcp`; other notices stay dropped | 🔵 In progress |
| [CV-020.DS-003.TS-2](cv-020-ds-003-ts-2-the-nested-call-format-is-pinned/index.md) | The Nested Call Format Is Pinned | Technical Story | A test feeds the mapping the events of a `codemode` call that holds an MCP call, as Pi 1.4.0 sent them, and expects the two operations with their own ids and statuses | 🔵 In progress |

## Done Condition

Both tests green in the whole suite, seen failing first; the Navigator sees the failed-server action in the dev app with a
server that cannot start.

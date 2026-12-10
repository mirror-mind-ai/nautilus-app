[< CV-020](../index.md)

# CV-020.DS-003 - A Failed Server Is Said

**Status:** ✅ Done 2026-12-08, accepted by the Navigator ("Aceito a DS-003, feche e mescle"); merged into `main` with `--no-ff` as `8837644b` (code `5e83f059`); no push, release or publication. Reduced by the Navigator on 2026-12-08 ("reduza a DS-003 ao aviso de falha e ao teste do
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
| [CV-020.DS-003.TS-1](cv-020-ds-003-ts-1-pis-mcp-warning-reaches-the-actions/index.md) | Pi's MCP Warning Reaches the Actions | Technical Story | The event mapping turns Pi's "MCP servers need attention" notice into a failed action in the turn's list, without the line that points at `/mcp`; other notices stay dropped | ✅ Done |
| [CV-020.DS-003.TS-2](cv-020-ds-003-ts-2-the-nested-call-format-is-pinned/index.md) | The Nested Call Format Is Pinned | Technical Story | A test feeds the mapping the events of a `codemode` call that holds an MCP call, as Pi 1.4.0 sent them, and expects the two operations with their own ids and statuses | ✅ Done |

## What Was Built (2026-12-08)

On the branch `cv-020-a-failed-server-is-said`, cut from `origin/main` and brought to `main`'s head (`be75b79c`). `mapMcpNotice`
in `src/agent/piProcessStream.ts` maps an `extension_ui_request` that is a `notify`, of type `warning`, whose text begins
`MCP `, to an `operation_update` named `MCP`, `failed`, `isError`, id `mcp-notice-<Pi's id>`, output the notice without
its `Run /mcp to fix.` line. Everything else Pi sends in that family is dropped, as before.

**Tests.** Three in `src/tests/piProcessStream.test.ts`. The notice test was seen failing first. The other two pass before
and after, because they pin what already holds (other notices and requests stay dropped; a call nested in `codemode` is one
more operation with its own id): they are contract tests, not red-first ones. Whole TypeScript suite 453 files, 3,876 passed,
10 skipped; `npm run build` passes. No Rust file changed.

**Not shown:** the action in the dev app with a server that cannot start. Whether the live view and the Activity draw a
failed action named `MCP` well is read from how they draw any failed tool, not seen.

## Run by the Navigator in the dev app (2026-12-08)

Two screenshots and a server log; the test `~/.pi/agent/mcp.json` held a server `broken` (a command that does not exist) and, in the
second run, also `good` (a small echo server).

- **A failed server alone.** A turn that said only "oi" showed one action, `MCP`, FAILED, with the text `MCP servers need
  attention:` and `broken: failed: spawn /nonexistent/cv020-broken-server ENOENT`. No `Run /mcp to fix.` line. The agent
  answered normally.
- **A failed and a good server together.** The turn that asked for the echo of `good` showed `MCP` FAILED and, below it, the
  agent's own actions (`Thinking`, 4 tools), and the answer `echo: olá`. The server's log shows `initialize`, `tools/list`,
  `tools/call echo` and the folder the server ran in: **the Journey's own folder**, which settles what DS-002's run left read
  from CR176 and not observed.
- **One thing the screenshot shows and I did not plan for:** in the second turn the `MCP` item is **collapsed**: its header
  and FAILED are visible, its text is not until it is opened. In the first turn it was the only action and was open. Whether
  that is the app's default for any failed tool beside other actions, or specific to this one, was not checked.

## Done Condition

Both tests green in the whole suite, seen failing first; the Navigator sees the failed-server action in the dev app with a
server that cannot start.

## Merge and what was left out (2026-12-08)

Merged as `8837644b`, no conflict. On the merged result, in a clean environment: TypeScript 455 files, 3,878 passed, 10 skipped; `npm run build` passes; the Rust suite was not rerun, since no Rust file changed after DS-002's run (684 passed). The worktree and branch were removed and the test `~/.pi/agent/mcp.json` was deleted. **Left out, as a Change Request of its own:** the visual treatment of a tool that fails in the chat (the `MCP` item showed closed beside other actions): [CR361](../../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr361-show-why-a-tool-failed-in-the-chat.md).

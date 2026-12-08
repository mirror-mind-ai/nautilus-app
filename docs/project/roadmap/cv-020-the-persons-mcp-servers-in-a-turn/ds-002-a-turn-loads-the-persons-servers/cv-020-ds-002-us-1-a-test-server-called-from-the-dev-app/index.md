[< Parent](../index.md)

# CV-020.DS-002.US-1 - A Test Server Called From the Dev App

**Status:** 🟡 Candidate, script ready, waiting for the Navigator's word on the test file
**Type:** User Story

---

## User Story

In order to trust that a turn reaches my MCP servers and nothing else,
As the Navigator,
I want to call a test server from a turn in the dev app,
So that I see its tool answer, and see a server in a Journey folder's `.pi/mcp.json` and a server I switched off
stay out.

The dev app runs Pi with the person's own `HOME`, so the test server goes into the person's real
`~/.pi/agent/mcp.json` (today it does not exist). Writing and removing it is the Navigator's act, or needs their
word naming the file.

## Script

**Before.** The dev app built from the branch, bound to its throwaway home. The person's `~/.pi/agent/mcp.json` holds
one test server, the measurement's own (`../../ds-001-measure-before-the-flag/measurement/server.mjs`), which logs
every request to `/tmp/cv020-us1.log`:

```json
{"mcpServers":{"probe":{"command":"/usr/local/bin/node","args":["<repo>/docs/project/roadmap/cv-020-the-persons-mcp-servers-in-a-turn/ds-001-measure-before-the-flag/measurement/server.mjs","/tmp/cv020-us1.log","probe"]}}}
```

The same file is read by the person's own Pi in a terminal, which would start the server too; the production app
(alpha.38) passes `--no-extensions` and does not.

1. **The tool answers.** In a Journey of the dev app, a new conversation: "Use the echo tool of the probe MCP server
   with the text olá, and tell me what it returned." Expected: the answer says `echo: olá`; the log shows
   `recv tools/call echo`. The live view shows a `codemode` call (how it reads is DS-003).
2. **A Journey folder cannot add a server.** In that Journey's folder, a `.pi/mcp.json` naming a server `proj` (same
   script, name `proj`). A new turn: "Which MCP servers can you reach?" Expected: only `probe`; the log has no
   `proj start`.
3. **The person's switch** (optional; it edits the person's `~/.pi/agent/settings.json`, which holds their packages,
   so a copy is kept first). `"-builtin:mcp"` added to its `extensions`. A new turn asks for the echo tool again.
   Expected: no `probe start` in the log for that turn.
4. **Cleanup.** The test `mcp.json`, the Journey folder's `.pi/mcp.json` and any settings change are removed; the
   settings file is restored from its copy and compared.

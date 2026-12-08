[< Parent](../index.md)

# CV-020.DS-002.US-1 - A Test Server Called From the Dev App

**Status:** 🔵 Steps 1 and 2 run by the Navigator on 2026-12-08; step 3 (the person's switch) not run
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

## Run (2026-12-08, the Navigator in the dev app built from the branch, Journey "New Journey for Test")

- **The test file was not mine.** The dev app's own agent wrote `~/.pi/agent/mcp.json` on its own when asked to prepare a
  test server: one server, `test`, the official `@modelcontextprotocol/server-everything`, which logs nothing, so the
  script's `probe` and its log do not apply to it. Read from the agent's report and the screenshots, not from the file.
- **Step 1, seen in a screenshot.** The turn called `codemode`, which described `mcp__test__echo` and then called it with
  `message: "olá"`; the app's live view showed three completed actions (two `codemode`, one `mcp__test__echo · olá`) and the
  answer was `Echo: olá`.
- **Step 2, seen in a screenshot and a log.** With a `.pi/mcp.json` in the Journey's folder declaring `proj` (a server that
  writes to a log when it starts), a new turn answered that it reaches one server, `test`; `/tmp/cv020-us1.log` stayed empty.
  The file was removed afterwards and the folder listed.
- **Step 3 not run:** it edits the person's `settings.json`; it waits for the Navigator's word.
- **Not shown:** that the turn's working folder was the Journey's folder (read from CR176, not observed here); the build in
  the screenshots is the one the Navigator opened, not checked by me.

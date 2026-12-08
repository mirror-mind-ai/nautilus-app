[< Parent](../index.md)

# CV-020.DS-002.US-1 - A Test Server Called From the Dev App

**Status:** 🟡 Candidate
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
word naming the file. The script is written when TS-1 is built.

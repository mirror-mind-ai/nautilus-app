[< Parent](../index.md)

# CV-020.DS-003.TS-1 - Pi's MCP Warning Reaches the Actions

**Status:** ✅ Done, merged as `8837644b` (code `5e83f059`)
**Type:** Technical Story

---

## Technical Story

In order that a server that did not start is not a silent absence,
As the maintainer,
I want the event mapping to turn Pi's `notify` that begins `MCP ` into a failed action in the turn's list,
So that the person sees which server failed and why, in the place where they already read what the agent did.

The action is named `MCP`, status failed, with the notice as output and without its last line (`Run /mcp to fix.`).

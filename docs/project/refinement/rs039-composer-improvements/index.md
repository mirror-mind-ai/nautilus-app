[< Refinement Workbench](../index.md)

# RS039 - Composer Improvements

**Status:** active, three CRs captured and nothing built

## Framing

Opened on 2026-12-19 by the Navigator for the keyboard of the message field: cancel a running turn with Escape, and walk the last messages with the up arrow. Both read what the composer does today (only Enter is handled) and change nothing the agent sees. Numbered after the refinement directories and every branch were listed.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 391 | [CR391](cr391-cancel-the-turn-with-escape.md): Cancel the Turn With Escape | captured | read in the code; the order against other Escape uses is open |
| 392 | [CR392](cr392-repeat-earlier-messages-with-the-up-arrow.md): Repeat Earlier Messages With the Up Arrow | captured | read in the code; the source of the history is open |
| 412 | [CR412](cr412-send-pi-slash-commands-raw.md): Send Pi Slash Commands Without the Journey Header | captured | from the user's report, 2026-12-22 |
| 413 | [CR413](cr413-use-a-clickable-suggestion-in-the-composer.md): Put the Suggested Next Step in the Composer | captured | from the user's report, 2026-12-22 |
| 433 | [CR433](cr433-choose-the-model-intent-before-sending.md): Choose the Model Intent Before Sending | implemented | where the intent is chosen, below the composer or when sending; Enter opens the list, Esc closes it; branch `cr-433-choose-intent-before-sending` |

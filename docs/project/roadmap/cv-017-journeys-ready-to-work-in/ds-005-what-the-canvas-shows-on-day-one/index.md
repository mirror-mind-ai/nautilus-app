[< CV-017](../index.md)

# CV-017.DS-005 - What the Canvas Shows on Day One

**Status:** ⚪ Discarded 2026-12-19 by the Navigator: the canvas on the first day is not important and will be done another way. Kept as the record of what was considered.

## Outcome

Before the work has a shape of its own, the app draws a strip above an undrawn canvas from the
Journey's own files: counts and the Journey's level, with no model, no cost and no invented content.
Number cards and progress bars, written by the agent as plain text in a fenced block, are drawn by the
app in the canvas and in messages. When the work has a shape, the end-of-turn review writes the
canvas instructions and the first drawing.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-005.US-1 | Number Cards and Progress Bars | User Story | A `metrics` block draws number cards and a `progress` block draws real bars, in the canvas and in messages, with no HTML, falling back to a code block where they are not drawn | 🟡 Candidate |
| CV-017.DS-005.TS-1 | Count the Triad Files | Technical Story | A pure count over the starting files gives the decisions, the agreements and the history entries, by a convention fixed in its tests | 🟡 Candidate |
| CV-017.DS-005.US-2 | The Day-One Strip | User Story | Above the canvas the app draws the counts and the level with the vocabulary of US-1, and the canvas surface says plainly that its drawing comes when the work has a shape | 🟡 Candidate |
| CV-017.DS-005.TS-2 | The Canvas Appears When the Work Has a Shape | Technical Story | Over a short series of measured turns on a test Journey, the review writes `canvas-instructions.md` and the first drawing once, says so in one line, and does not redraw when nothing it shows changed | 🟡 Candidate |

## Order

US-1 needs nothing and can be pulled on its own. TS-1 needs DS-001's files. US-2 needs US-1 and TS-1.
TS-2 needs DS-002's review clause.

## Notes From the Exploration

- A progress bar needs a denominator; day one has none, so day-one visuals are counts and the level.
- Glyph bars made of characters are too small to read; the bars are drawn, not typed.
- The canvas file stays the agent's, as CR112 holds; the app's part lives in its own strip.

## Done Condition

Every story above is done, both blocks render on the macOS 12 floor and on Windows, and a test Journey
shows its strip on day one and its first drawing when the review judged the work had a shape.

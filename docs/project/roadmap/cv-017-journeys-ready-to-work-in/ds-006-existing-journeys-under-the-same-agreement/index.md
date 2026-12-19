[< CV-017](../index.md)

# CV-017.DS-006 - Existing Journeys Under the Same Agreement

**Status:** ✅ Done 2026-12-19, the Navigator saying it already works: US-1 and TS-1 were delivered by [CR375](../../../refinement/rs016-ongoing-product-improvements-and-adjustments/cr375-set-up-any-journey-and-set-it-up-again.md) on 2026-12-16 (merge `ac5e9195`). TS-2 and US-2, the drift of a folder, left as [CR382](../../../refinement/rs036-journey-and-pi-setup-improvements/cr382-see-a-journeys-folder-drift-and-decide.md).

## Outcome

A Journey that existed before this capability can be reviewed from its Journey Briefing panel. The
review writes the triad into the briefing as a mapping onto the Journey's current files (for a
software project, for example: code and docs as product, the refinement records as project, the
repository rules as process), and no file is moved. When the Journey's folder no longer mirrors the
tree, the panel offers that for review and repairs nothing.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-006.US-1 | Review This Journey | User Story | The Journey Briefing panel offers a review gesture that fills the composer, as Start and set up does, and can be run again | ✅ Done in CR375 |
| CV-017.DS-006.TS-1 | Compose the Review Message | Technical Story | A pure composer asks the agent to map project, process and product onto the existing files and to add the fixed parts to the briefing, moving nothing | ✅ Done in CR375 |
| CV-017.DS-006.TS-2 | Notice Folder Drift | Technical Story | A pure reading says when the registered folder no longer sits where the tree would plan it, or is missing, and never acts on it | ➡️ Became CR382 |
| CV-017.DS-006.US-2 | See the Drift and Decide | User Story | The panel shows the drift and what a move would involve; a move keeps its own plan and approval | ➡️ Became CR382 |

## Order

TS-1 needs DS-002.TS-1. US-1 needs TS-1 and DS-004's composer route. TS-2 needs DS-001.TS-1. US-2
needs TS-2.

## Done Condition

Every story above is done, and the Navigator has reviewed one existing Journey from its panel and found
its briefing carrying the mapping with no file moved.

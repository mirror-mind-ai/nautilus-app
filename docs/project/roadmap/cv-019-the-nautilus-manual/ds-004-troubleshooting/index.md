[< CV-019](../index.md)

# CV-019.DS-004 - Troubleshooting

**Status:** 🟡 Planned, 2026-12-20. The [plan](plan.md) waits for one decision of the Navigator. No branch yet.

## Outcome

When something looks wrong in a conversation, the agent answers from a page of the manual: what the app does, which versions are
affected, and when to report it. After this story Q21 to Q25 are covered by one page in `troubleshooting/`, written from the
code and read on GitHub.

## Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-004.US-1 | When a Turn Goes Wrong | User Story | One page, `troubleshooting/when-a-turn-goes-wrong.md`, with a heading per question: a cut thought (Q21), a Journey that cannot load its conversation (Q22), a turn that ends without an answer or a reason (Q23), a double Enter (Q24), an empty code box (Q25) |
| CV-019.DS-004.TS-1 | A Control for the Description's Limit | Technical Story | Q21 stops being the runner's control of what the skill's description does not route, because it will be covered; the control moves to a question the manual will not cover |

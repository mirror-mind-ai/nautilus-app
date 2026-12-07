[< CV-016](../index.md)

# CV-016.DS-005 - Linux Updates and a Release Route

**Status:** 🔵 In progress. Selected by the Navigator on 2026-12-06 ("Seleciono a DS-005"). The [plan](plan.md) is written and waits for his approval; no refinement stream is open and no CR is numbered.

## Outcome

A tagged build of the AppImage is signed with the updater key outside CI, published at the Linux targets of the updater endpoint, and an installed AppImage updates itself in place, restarts into the new version and keeps its Journeys. The route that does it is written down and tested, as the Windows one is. It is the second of the two stories of the self-update half of the bar of basic use (DS-004 was the first).

## Stories

Proposed in the [plan](plan.md); they become CRs when the plan is approved.

| Code | Story | Type | Status |
|------|-------|------|--------|
| TS-1 | The pure parts of the Linux route: names, addresses, manifests, the descriptor's check | Technical Story | 🟡 Planned |
| TS-2 | The route's stages: `plan`, `prepare`, `publish` and a rehearsal against a local server | Technical Story | 🟡 Planned |
| US-1 | The AppImage updates itself on the bench | User Story | 🟡 Planned |
| US-2 | What a person meets when the update cannot happen | User Story | 🟡 Planned |
| TS-3 | The Linux floor and the release guide | Technical Story | 🟡 Planned |

## Done Condition

Every story is done, the bench shows an installed AppImage offered an update by a local server, verifying its signature, replacing itself in place and restarting into the new version with its Journeys, the refusals are seen (a signature of another key, a folder the person cannot write), and the route is tested against fixtures. Pushing a tag, running the workflow on GitHub and publishing to `updates.mirrormind.sh` are separate, authorized acts and are not part of this delivery story.

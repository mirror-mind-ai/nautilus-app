[< CV-018](../index.md)

# CV-018.DS-004 - The Rehearsal on a Real Apple Silicon Mac

**Status:** 🔵 In progress. Pulled by the Navigator on 2026-12-04, with the acceptance of DS-003; the [plan](plan.md) is a proposal awaiting approval, and the [test guide](test-guide.md) holds the checks.

## Outcome

An arm64 app of version N is installed on a real Apple Silicon Mac, finds N+1 through the app's own update, installs it, reopens on N+1 with its data intact, all on a rehearsal channel that is not the production one. It is the only gate of CV-018 that needs an arm64 Mac and a person, and nothing arm64 reaches the production channel before it passes. The Mac is Vinicius's (an M3), the person who has already run the arm64 test bundle.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-004.TS-1](cv-018-ds-004-ts-1-the-rehearsal-channel/index.md) | The Rehearsal Channel | Technical Story | A rehearsal base URL, folder and update configuration that no production route can write to and no production app polls, with the arm64 preflight reading it | 🟡 Candidate |
| [CV-018.DS-004.TS-2](cv-018-ds-004-ts-2-the-rehearsal-build/index.md) | The Rehearsal Build | Technical Story | Pushing a branch named `rehearsal/<version>` builds the arm64 app of that version against the rehearsal channel and leaves the bundle as an artifact | 🟡 Candidate |
| [CV-018.DS-004.TS-3](cv-018-ds-004-ts-3-the-rehearsal-publication/index.md) | The Rehearsal Publication | Technical Story | The publication route, told it is a rehearsal, signs and publishes to the rehearsal folder only, with no GitHub release, and verifies what it served | 🟡 Candidate |
| [CV-018.DS-004.US-1](cv-018-ds-004-us-1-install-update-and-reopen-on-a-real-mac/index.md) | Install, Update and Reopen on a Real Mac | User Story | On the tester's Mac, version N is installed, N+1 is offered and installed by the app, the app reopens on N+1 with its data, and the times and what was seen are written down | 🟡 Candidate |

## Done Condition

The rehearsal passes on a real Apple Silicon Mac, the rehearsal folder is removed from the host, and the Navigator accepts the report. Only then is a production arm64 release a release act (the Navigator's "publique").

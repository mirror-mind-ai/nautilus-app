[< CV-018](../index.md)

# CV-018.DS-004 - The First arm64 Release, to Its One Tester

**Status:** 🔵 In progress. Pulled by the Navigator on 2026-12-04; re-planned the same day when the Navigator dropped the rehearsal ("eu nao queria fazer um rehearsal e depois ter que pedir pra ele instalar novamente a versao de producao"). The [plan](plan.md) is a proposal awaiting approval, and the [test guide](test-guide.md) holds the checks.

## Outcome

The first arm64 release is a real release on the production channel, and the only person who uses it is the tester with an Apple Silicon Mac (Vinicius, an M3), who installs it in place of the Intel build. The site does not offer it and nobody else is told, until it has proved itself with him. It is shipped through the route of DS-003, and the proof that the app updates itself on arm64 is the next real release.

## Why There Is No Rehearsal (Navigator, 2026-12-04)

A rehearsal would have meant a build on another channel, a second install and then a return to production for the tester. He is the only arm64 user; the arm64 lane holds only arm64 manifests, so a mistake cannot reach an Intel or Windows app; and nothing is advertised. The production channel is therefore the test bench, and the safety is in the route (the checks of DS-001 to DS-003, a `prepare` that writes nothing, a confirmation, a blocking verification) and in the way back.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-004.TS-1](cv-018-ds-004-ts-1-the-arm64-steps-in-the-release-procedure/index.md) | The arm64 Steps in the Release Procedure | Technical Story | The release guide and the Journey's instruction say that the arm64 route follows the Intel and Windows ones, and under what word | 🟡 Candidate |
| [CV-018.DS-004.US-1](cv-018-ds-004-us-1-the-release-and-the-install-on-a-real-mac/index.md) | The Release and the Install on a Real Mac | User Story | A release carries the arm64 bundle; the tester installs it from the DMG in place of the Intel app, opens it, and reports | 🟡 Candidate |
| [CV-018.DS-004.US-2](cv-018-ds-004-us-2-the-update-to-the-next-release/index.md) | The Update to the Next Release | User Story | On the next release, the arm64 app offers the update, installs it and reopens on the new version with the tester's data | 🟡 Candidate |

## Done Condition

The tester's arm64 app updated itself to a later release and works, and the Navigator accepts the report. Only then does DS-005 (the site) offer the arm64 build to others.

[< CV-018](../index.md)

# CV-018.DS-003 - The arm64 Publication Route

**Status:** 🔵 In progress. Pulled by the Navigator on 2026-12-04, with the acceptance of DS-002; the [plan](plan.md) is a proposal awaiting approval, and the [test guide](test-guide.md) holds the checks.

## Outcome

A second release route, run on the publisher's machine after the macOS x64 route, takes the bundle the arm64 workflow built from a tag, verifies it, signs the updater archive with the key that never leaves that machine, and publishes it: the GitHub release assets, the manifests of the `macos-arm64` lane, a download of its own, and the evidence. Every published URL is verified, and the x64 and Windows publications are left exactly as they are. The route is built and tested with fakes; nothing is published to the real host by this story.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-003.TS-1](cv-018-ds-003-ts-1-the-arm64-names-lanes-and-download/index.md) | The arm64 Names, Lanes and Download | Technical Story | The arm64 download alias, its manifest, its checksums, its GitHub asset names and the lanes to write are one source, and none of them can collide with an x64 or Windows name | 🟡 Candidate |
| [CV-018.DS-003.TS-2](cv-018-ds-003-ts-2-verify-what-the-host-serves/index.md) | Verify What the Host Serves | Technical Story | After publishing, every arm64 manifest, the download alias and the bytes behind them are fetched and compared with what was confirmed | 🟡 Candidate |
| [CV-018.DS-003.TS-3](cv-018-ds-003-ts-3-the-route-prepare-and-publish/index.md) | The Route: Prepare and Publish | Technical Story | `plan`, `prepare`, `publish --yes` and `reset` fetch the CI bundle, verify it, sign it, stage it and publish it in stages that can be resumed, only after confirmation | 🟡 Candidate |
| [CV-018.DS-003.TS-4](cv-018-ds-003-ts-4-the-arm64-release-guide/index.md) | The arm64 Release Guide | Technical Story | A guide says how the route is run, what it publishes and what it does not, beside the Windows one | 🟡 Candidate |
| [CV-018.DS-003.US-1](cv-018-ds-003-us-1-read-the-plan-and-the-confirmation/index.md) | Read the Plan and the Confirmation | User Story | The Navigator reads the dry-run plan and the confirmation the route would ask for, and sees that x64 and Windows are not in it | 🟡 Candidate |

## Done Condition

The route's tests pass with fakes, a dry-run plan and a confirmation are accepted by the Navigator, and no real publication was made. The first real publication belongs to DS-004's rehearsal and then to a release.

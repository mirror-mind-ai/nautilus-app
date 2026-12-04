[< CV-018](../index.md)

# CV-018.DS-002 - The arm64 Release Bundle

**Status:** 🔵 In progress. Pulled by the Navigator on 2026-12-04 ("Vamos para o próximo passo", right after accepting DS-001); the [plan](plan.md) is a proposal awaiting approval, and the [test guide](test-guide.md) holds the checks.

## Outcome

A tagged workflow on GitHub's arm64 runner builds the user-channel Nautilus for Mirror as a native arm64 app, sealed ad hoc, without the updater signature and without any key, and hands the publisher what DS-003 needs: the `.app` packed as the updater archive, the DMG, and a descriptor that binds those bytes to the tag and the revision. Nothing is published, and the app is not opened by the workflow.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-002.TS-1](cv-018-ds-002-ts-1-an-arm64-release-build/index.md) | An arm64 Release Build | Technical Story | One command builds the user channel for arm64 from the user configuration, the unsigned overlay, the arm64 update overlay and an ad hoc seal, and the preflight reads the merged result as an arm64 build | 🟡 Candidate |
| [CV-018.DS-002.TS-2](cv-018-ds-002-ts-2-a-descriptor-that-binds-the-bundle-to-its-tag/index.md) | A Descriptor That Binds the Bundle to Its Tag | Technical Story | The archive and the DMG are described with their digests, version, revision and architecture, and a descriptor that does not match the tag is refused | 🟡 Candidate |
| [CV-018.DS-002.TS-3](cv-018-ds-002-ts-3-the-arm64-release-workflow/index.md) | The arm64 Release Workflow | Technical Story | On a tag, the arm64 runner builds, checks, seals, packs and uploads the bundle, with a read-only token and no secret | 🟡 Candidate |
| [CV-018.DS-002.US-1](cv-018-ds-002-us-1-take-the-bundle-and-check-it-from-outside/index.md) | Take the Bundle and Check It From Outside | User Story | The Navigator downloads the artifact and checks identity, architecture, the lane inside the app and the digests, without opening the app | 🟡 Candidate |

## Done Condition

A run of the workflow on a branch (the tag guard is for tags) leaves an artifact whose app, archive and DMG pass the checks from outside, and no secret was present in the run.

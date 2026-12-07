[< RS032](index.md)

# CR353: Run the Linux Route End to End Against Fixtures

**Status:** done 2026-12-06; validated by the Navigator ("Valido a CR353: feche-a e a TS-2"); built test first on the branch `cv-016-nautilus-on-linux` (`79ba2e6f`) and checked on the Mac; not run against the real `gh`, host or workflow artifact; not merged into `main`, not pushed
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey, approving the plan of CV-016.DS-005: "Abra a RS com uma CR por história". This CR carries the story CV-016.DS-005.TS-2.

## Friction

The story and its reasons are in [CV-016.DS-005.TS-2](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/cv-016-ds-005-ts-2-the-routes-stages/index.md) and in the [plan](../../roadmap/cv-016-nautilus-on-linux/ds-005-linux-updates-and-a-release-route/plan.md).

## What was planned

The story's acceptance behavior and its tests first, as written there. This document carries the status and the evidence; the story carries the intent.

## What was built

`scripts/linux_release.mjs` now has the route: `plan`, `prepare`, `publish [--yes]` and `reset` (`npm run release:linux`), and the pure parts that serve them: `selectLinuxReleaseRun`, `stageLinuxPublication`, `linuxPublicationCommands` (the AppImage and the stable download first, the manifests last), `verifyPublishedLinuxEndpoints` (blocking), `linuxConfirmationPayload`, `renderLinuxConfirmation` and `renderLinuxPublicationEvidence`. `prepareLinuxRelease` and `publishLinuxRelease` take what they touch outside (`git`, `gh`, the signer, the copy to the update host, the fetches, the clock) as dependencies, so the test runs the stages end to end: the workflow's artifact comes from a fixture, the key is a throwaway made by the Tauri CLI for the test, the update host is a folder, and the verification reads that folder as the host. 22 new tests in `src/tests/linuxReleaseRoute.test.mjs` were seen failing first; they cover the run selection, the staging, the order of the upload, the verification refusing every kind of stale or altered answer, the confirmation, the evidence, the whole route, the refusals (a descriptor of another revision, a signature of another key, a staged file that changed, publishing without `--yes` or before `prepare`) and the dry-run `plan`.

Checked on the Mac with the neighbours (`linuxRelease`, `windowsRelease`, `macosArm64Publication`, `linuxReleaseWorkflow`): 94 passed, 8 skipped; `tsc` with no error. The Windows script only had four helpers exported (`defaultSigningKey`, `shellQuote`, `defaultFetchJson`, `defaultFetchBinary`); its behavior is unchanged and its tests pass.

## Not Done

- Not validated by the Navigator, not merged into `main`, not pushed.

## Falsifier

The story's acceptance behavior, observed as written there.

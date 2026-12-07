[< Parent](../index.md)

# CV-016.DS-005.TS-2 - The Route's Stages

**Status:** ✅ Done 2026-12-06, validated by the Navigator. Built test first on the branch (`79ba2e6f`) and checked on the Mac. Not run against the real `gh`, the real host or a real workflow artifact: that needs a tag and a run on GitHub, which are separate, authorized acts. Opened by [CR353](../../../../refinement/rs032-nautilus-on-linux-updates-and-a-release-route/cr353-run-the-linux-route-end-to-end-against-fixtures.md) on 2026-12-06.
**Type:** Technical Story

---

## Technical Story

In order that a Linux release is prepared and published the way the Windows one is,
As the publisher,
I want `plan`, `prepare` and `publish --yes` for Linux,
So that I sign on my machine what CI built, confirm once, and have every polled URL verified.

## Outcome

`npm run release:linux` prints the plan and executes nothing; `prepare` finds the workflow run of the tag's revision, downloads the artifact, checks the descriptor, signs the AppImage with the updater key and checks the signature the way the application will, stages and prints one confirmation; `publish --yes` uploads the AppImage and its signature, the stable download with `SHA256SUMS` and `latest.json`, then the manifests last, verifies every polled URL and the served bytes (blocking), and writes the evidence. Each stage is recorded and resumes. A test runs the stages against a local server.

## Acceptance Behavior

```text
Given a run of the tag's workflow and the publisher's key
When prepare and publish --yes are run
Then the AppImage is signed outside CI, nothing is published before the one confirmation,
  the manifests go last, and every polled URL serves this version, this signature and these bytes
```

## Tests First

- A test as `windowsRelease.test.mjs` has it: the stages against a local server, the refusal of a run still going or failed, of a descriptor of another tag, and of a signature made by another key.
- `package.json` has `release:linux`; the macOS and Windows routes' tests stay green.

## What the Reading of the Code Predicts

These are predictions written before the run, to be confirmed or refuted.

- Most of the Windows route's code can be shared or mirrored; the new parts are the names and the manifest targets.
- The route needs the workflow's artifact, which exists only after a run on GitHub; until the Navigator authorizes one, `prepare` is proven on fixtures only.

## Out Of Scope

- Running the workflow on GitHub and publishing to `updates.mirrormind.sh`: separate, authorized acts.

## Validation

The stages pass against fixtures on the Mac, and a dry run (`plan`) prints what a real one would do.

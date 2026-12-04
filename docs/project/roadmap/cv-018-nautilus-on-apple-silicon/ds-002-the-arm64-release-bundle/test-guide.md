[< Story](index.md)

# Test Guide - CV-018.DS-002

Built test first. Nothing here holds a key, opens the app, publishes, or touches a Mirror home.

## Aggregate Validation

Passes when a workflow run on the branch leaves an artifact that checks out from outside (US-1), and the file tests pass in a clean environment with `/usr/sbin` on the PATH.

## Automated Validation

| Story | Test |
|-------|------|
| TS-1 | the composed arm64 configuration is the user channel (name, identifier), asks for no updater artifacts, polls the arm64 lane, signs ad hoc; the preflight reads it as arm64 and blocks it as user; the mode starts no signing key lookup |
| TS-2 | a descriptor lists digest, size, name, version, revision and architecture of archive and DMG; `verify` refuses a wrong tag, a wrong revision, an altered file, an archive whose top entry is not the app or that holds `._` files, and an app of the other architecture |
| TS-3 | the workflow's triggers, tag guard, read-only token, no `secrets.`, pinned actions, the architecture guard, the order of the steps and the 30 days of the artifact are asserted on the file, as for the other workflows |

## Navigator Validation

US-1, on a real artifact. The first workflow run is also the first time the ad hoc seal through the build and the DMG on a headless runner are exercised; a failure there is a finding, recorded, not a defect hidden.

## Pass and Fail

Fail if a secret is referenced, if any x64 script or workflow changed, or if an artifact name lacks `arm64`.

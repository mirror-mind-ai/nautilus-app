[< Story](index.md)

# Test Guide - CV-018.DS-001

Built test first. Nothing here touches the host, a signing key, or any Mirror home. Run in a clean environment with a scratch `HOME`.

## Aggregate Validation

Passes when every child story passes and the dry-run plans show: the x64 plan with `darwin` and `darwin-x86_64` and the unchanged archive name; the arm64 plan with only `macos-arm64`, the arm64 archive name, and no path in common with the x64 one.

## Automated Validation

| Story | Test | Red before |
|-------|------|-----------|
| TS-1 | the x64 archive is offered on `darwin` and `darwin-x86_64` only; the macOS route has no copy of the lanes | yes (3 red), done |
| TS-2 | the user-channel config still demands `{{target}}`; the arm64 overlay's endpoint is the fixed lane; the preflight rejects the user config with a fixed lane, and the arm64 overlay with `{{target}}`; the merged arm64 config keeps the user channel's pubkey | to write |
| TS-3 | plan, stage and verify take an architecture; an arm64 plan names no x64 path and the reverse; an archive whose executable is of the other architecture is refused; the x64 plan equals the one recorded before the story | to write |

## Navigator Validation

US-1: run the two dry-run plans (commands in the story) and read them.

## Pass and Fail

Fail if any x64 or Windows path, manifest field or artifact name differs from before, or if any story writes outside the repository's `.tmp/`.

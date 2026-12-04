[< Story](index.md)

# Test Guide - CV-018.DS-004

There is no rehearsal channel. The checks are the ones the route already has, a `prepare` that writes nothing, and the tester's report.

## Automated Validation

| Story | Test |
|-------|------|
| TS-1 | the release guide names the arm64 route after the Intel and Windows ones, and the instruction the Journey carries does too |

## Before the First `publish --yes`

`prepare` is run for real against the tag's workflow run (writes nothing to the host or GitHub). The confirmation it prints is read by the Navigator. `publish --yes` is run only on the Navigator's word, from a dedicated worktree, after the x64 and Windows routes.

## Tester Validation

**US-1.** The tester downloads the DMG from the arm64 download address the Navigator gives him, replaces the Intel app with it, opens it (context menu the first time), and reports: that it opens, the version shown, that his Journeys and Conversations are as they were, how long the first opening took, and any macOS prompt.

**US-2.** On the release after, the tester opens the app, lets it check for updates, installs the one it offers, and reports: that it was offered by itself, the versions before and after, that it reopened, that his data is as it was, and any macOS prompt. The agent reads from the host, if the Navigator allows, that the app polled `macos-arm64`.

## Pass and Fail

Pass US-1: installed, opens, data intact. Pass US-2: offered, installed, reopened on the new version, data intact. A failure is a finding written down, with the way back (the Intel DMG) offered.

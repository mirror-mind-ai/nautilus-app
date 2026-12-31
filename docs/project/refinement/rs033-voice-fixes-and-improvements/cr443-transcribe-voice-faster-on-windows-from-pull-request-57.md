[< RS033](index.md)

# CR443: Transcribe Voice Faster on Windows, from Pull Request #57

**Status:** captured 2026-12-31. Not started; the pull request is open and not merged, and its decisions below are the Navigator's
**Difficulty (estimated):** medium: the code is small, but it moves a published component and a manifest that every platform reads
**Driver:** Navigator
**Delivery:** none yet; the source is pull request #57 of @rodrigoimmaginario (branch `perf/voice-faster-transcription`, +79 -22)
**Requested:** by the Navigator on 2026-12-31, while evaluating the open pull requests: voice work is RS033's, so the pull request is taken up here and not on its own

## Friction

On Windows the wait after a dictation is long: the author measured 9.9 to 12.6 s for a 20 s recording and 27 to 55 s for a 45 s one on a 16-processor laptop. `whisper-cli` computes with `min(4, processors)` threads unless told otherwise, and the published component is built from whisper.cpp 1.8.3.

## What The Pull Request Does

- The Windows build recipe (`voice-windows.yml`, `build_whisper_cli_windows.cmd`) names whisper.cpp 1.9.6, commit `96ec4d98`: still one static executable.
- The app passes `--threads` only to a Windows component newer than 1.8.3: half the processors, never below the default, never above 8. With 1.8.3 and on macOS the arguments are as before.
- Measured by the author on one machine: 20 s recording 6.5 to 7.9 s, 45 s recording 17.9 to 22.0 s. Transcripts differ from 1.8.3's in 0 to 5 words in 18 to 156.
- `docs/architecture/voice-transcription.md` records the arguments and the measurement.

## What Merging Alone Does

Nothing for anyone. The gain needs the component published to the update host and named in the voice manifest, and the app never replaces an installed component, so whoever has voice today stays on 1.8.3 until they remove it and install it again.

## To Decide Before It Is Planned

- **The manifest has one `componentVersion` for every platform**, and macOS stays on 1.8.3. How to say both.
- **Whether people who already have voice are offered the newer component**, which the pull request leaves out.
- **Publishing the component** is a release act of its own, with its own word.
- **What the Navigator wants measured** beyond one machine and one language: fewer processors, AMD, Windows on ARM, and macOS, whose checks on the pull request were cancelled twice after 15 minutes without a runner and have never run.
- **How it sits beside CR326 and CR378** (voice on arm64 and on Linux), which also change the component and the manifest.

## Read

The pull request's description and its CI (Windows build and tests passed; the macOS and arm64 jobs were cancelled for want of a runner). Not run here.

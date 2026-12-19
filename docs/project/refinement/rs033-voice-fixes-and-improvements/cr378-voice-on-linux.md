[< RS033](index.md)

# CR378: Voice on Linux

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, in this Journey: "a DS-006 · Voice on Linux deve ser transformada em uma CR e adicionada a essa RS". It was CV-016.DS-006, a candidate story outside the bar of the first Linux release ("may follow the first release"); the CV-016 table now points here.

## Friction

Nautilus on Linux, a Preview since alpha.37, has no voice. The release note says it: "No transcription component exists for Linux yet, and the web view reports a missing media element at every start." Someone on Linux who opens dictation meets a feature the macOS Intel and Windows builds have.

## What Is Known

Read from CV-016 and the alpha.37 note, not run on Linux for this CR.

- The voice component is a `whisper.cpp` command-line program, installed on request, selected by platform and architecture from a published manifest. Entries exist for macOS and Windows only (`scripts/voice_component_manifest.mjs`, `scripts/build_whisper_cli_macos.sh`, `scripts/build_whisper_cli_windows.cmd`).
- The story as it was written: a whisper.cpp build for Linux, pinned by commit and proven on a sample, a manifest entry, and the microphone permission through WebKitGTK.
- The Linux bench exists (the Linux Mint virtual machine of CV-016), where it can be run.

## Not Known

Whether the web view of Linux offers the microphone at all (the "missing media element" at every start suggests it may not, and that is a finding to read before a build); which distributions and CPU features the binary must run on; whether an AppImage can carry or fetch the component the way the other builds do; the size and time of a transcription on the bench.

## To Plan When It Is Pulled

Read the media error first, because a component without a microphone is no voice. Then the build on the bench pinned by commit and checked as the macOS one is by `scripts/check_whisper_cli_macos.mjs`, a manifest entry for Linux that leaves the others unchanged, and a run by the Navigator on the bench. The release must say what Linux does until this is done, as it does now.

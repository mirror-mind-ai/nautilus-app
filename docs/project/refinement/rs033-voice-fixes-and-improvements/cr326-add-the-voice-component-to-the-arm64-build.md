[< RS033](index.md)

# CR326: Add the Voice Component to the arm64 Build

**Status:** captured 2026-12-04. Not started; it needs the arm64 bundle of CV-018.DS-002 to exist.
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Moved:** to RS033 on 2026-12-19. The arm64 bundle it waited for exists since alpha.36 (read from that release's note), so the CR can be planned when it is pulled.
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-04, when the Navigator approved CV-018: "o arm pode sair sem voz, mas crie CR pra adicionarmos
depois".

## Friction

The first arm64 build of Nautilus ships without the voice component. Someone on an Apple Silicon Mac who opens the
voice feature meets a feature that the Intel build has. The release and the site must say so until this is done.

## What Is Known

- The only published `whisper-cli` for macOS is the x64 one, built by `scripts/build_whisper_cli_macos.sh` with
  `-DCMAKE_OSX_ARCHITECTURES=x86_64` and a deployment target of 12.0 (CR278).
- The voice manifest generator takes `platform:arch:path` entries, and the Rust parser selects an entry by
  platform and architecture; a unit test selects `macos/aarch64`. So the mechanism is there. What is missing is an
  arm64 binary and its entry in the published manifest.
- An earlier note of this work said that the parser refuses `macos/aarch64`. That was imprecise: it is the
  published manifest that has no such entry.

## Not Known

What the arm64 app shows when the manifest has no entry for it (a plain "not available" or an error); the build
on the arm64 runner and its floor (the arm64 floor is macOS 12 as well, but the Metal symbols that stopped the
x64 build on macOS 12 to 13.2 were checked only for x64); the size and the time of a transcription on Apple
Silicon.

## To Plan When It Is Pulled

Build `whisper-cli` for arm64 on the runner with the check of `scripts/check_whisper_cli_macos.mjs`; publish it
under a new name (a served artifact is never replaced); add the `macos/aarch64` entry to the voice manifest
without changing the x64 one; test on a real Apple Silicon Mac. Meanwhile, say what the app shows today.

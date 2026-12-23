# Local Voice Transcription Boundary

Mirror Desktop can turn a spoken prompt into editable Composer text. The capability belongs to the desktop application, not to Mirror Core, Pi or any network service. This document defines the boundary delivered by CV-008.DS-005.

## Authority model

```text
Microphone consent          explicit user action per recording (WebView permission)
Component consent           explicit user action per installation (in-app dialog)
Audio                       in-memory in the WebView, one ephemeral temp WAV in native code
Transcript                  plain text appended to the draft captured at recording start
Send                        always manual; transcription never starts an agent turn
```

Installation consent and microphone consent are different decisions. Installing the component never turns on the microphone, and finishing installation never starts a recording.

## Managed component

The transcription engine is a pinned `whisper.cpp` command-line executable plus one multilingual model, both stored under channel-scoped app data:

```text
<app-data>/voice-transcription/
  installed.v1.json      receipt: version, platform, architecture, file names, sizes, sha256, installedAt
  current/whisper-cli    executable, pinned by the manifest
  current/<model>.bin    default model, pinned by the manifest
  tmp/                   ephemeral WAV files, deleted after every attempt
```

Stable, Eval and Dev channels own separate app-data roots, so their components never collide. Removing the component deletes the whole directory.

Executables are built as self-contained binaries that link only system frameworks (`BUILD_SHARED_LIBS=OFF`). No archive extraction is required, so the app does not carry archive or ffmpeg dependencies.

## Component manifest

The native boundary accepts only this manifest, fetched from a Mirror-controlled `https` origin:

```json
{
  "schemaVersion": "1.0.0",
  "product": "Mirror Desktop",
  "component": "whisper.cpp",
  "componentVersion": "1.8.3",
  "executables": [
    { "platform": "macos", "architecture": "x64", "fileName": "whisper-cli", "url": "https://updates.mirrormind.sh/mirror-desktop/voice/whisper-cli-macos-x64", "sha256": "…", "sizeBytes": 2626216 },
    { "platform": "windows", "architecture": "x64", "fileName": "whisper-cli-v1.8.3-windows-x64.exe", "url": "https://updates.mirrormind.sh/mirror-desktop/voice/whisper-cli-v1.8.3-windows-x64.exe", "sha256": "…", "sizeBytes": 2195968 }
  ],
  "models": [
    { "id": "base-q5_1", "fileName": "ggml-base-q5_1.bin", "url": "https://updates.mirrormind.sh/mirror-desktop/voice/ggml-base-q5_1.bin", "sha256": "…", "sizeBytes": 59707625 }
  ],
  "defaultModel": "base-q5_1"
}
```

Rules: URLs must be `https`; SHA-256 digests are lowercase 64-character hex; file names are plain names without path separators; sizes are bounded (executable ≤ 96 MiB, model ≤ 768 MiB). Every entry in `models` must validate, and `defaultModel` must name one of them. Downloaded bytes must match both size and digest before anything is moved into `current/`. The default manifest URL is compiled in; the development channel may override it with `MIRROR_DESKTOP_VOICE_MANIFEST_URL` and may use loopback `http` for rehearsal. Upstream repositories are never contacted by the product; artifacts are curated with `scripts/voice_component_manifest.mjs`. The macOS x64 executable is built by `scripts/build_whisper_cli_macos.sh` at the same commit, for the macOS floor, without Accelerate, and `scripts/check_whisper_cli_macos.mjs` refuses one that needs a newer macOS or imports a symbol macOS 12 lacks (CR278). The Windows executable is built from a pinned whisper.cpp commit by the hand-run `.github/workflows/voice-windows.yml`, which proves it imports only Windows' own DLLs and transcribes with the published model before keeping it (CR240).

The voice manifest is independent from the self-update manifest. Updating the app never replaces the component and vice versa.

## Native commands

| Command | Input | Effect |
|---|---|---|
| `voice_transcription_status` | none | Reports `not_installed`, `ready`, `damaged` or `unsupported` with version, model and size; a component that looks ready is also started with `-h`, and one the system will not run is `damaged` (CR280). Read-only, no network. |
| `voice_transcription_catalog` | none | Fetches the manifest and reports the models it offers with their sizes. Read-only; installs nothing. |
| `voice_transcription_install` | optional model id | Fetches the manifest, downloads, verifies and installs. An unknown model id fails closed rather than falling back to the default. Emits `voice-transcription-progress` events. |
| `voice_transcription_remove` | none | Deletes the component directory. |
| `voice_transcription_transcribe` | WAV bytes, optional two-letter language | Validates 16 kHz mono PCM16 WAV within five minutes, writes one temp file, runs the pinned executable with fixed arguments and a timeout, deletes the temp file and returns text plus timing. |

The frontend never sends paths, executable names or arguments. The argument vector is fixed:

```text
--model <current model> --file <temp wav> --language <auto|xx> --no-timestamps --no-prints [--threads <n>] [--audio-ctx <n>]
```

`--audio-ctx` sizes the encoder's window to a recording shorter than 28 s. `--threads` is set only on Windows with a component newer than 1.8.3: half the processors, never below whisper-cli's own default of min(4, processors) and never above 8. On a 16-processor laptop the Windows component built from whisper.cpp 1.9.6 with 8 threads waited 6.5–7.9 s for a 20 s recording and 17.9–22.0 s for a 45 s one, where 1.8.3 with its default 4 waited 9.9–12.6 s and 27.3–55.3 s. The transcripts were close, not identical: 0 of 18, 1 of 36, 4 of 81 and 5 of 156 words differed on recordings of 8, 20, 45 and 90 s. On 1.8.3, 8 threads were at times slower than 4, and macOS was not measured, so both keep the default.

## Model choice

Accuracy and speed trade off sharply by model, and the right answer depends on the machine, so the choice is exposed rather than assumed. The install dialog and Settings → Voice list every model the manifest offers with its size and a plain description; `defaultModel` is marked as recommended. Selecting a different model than the installed one offers a switch, which redownloads only the model and replaces the installed one — the engine and the receipt are rewritten atomically, so a failed switch leaves the previous component intact.

The recommended default is `small-q5_1`. `base-q5_1` is faster but was measured unusable for Portuguese dictation; `large-v3-turbo-q5_0` is accurate but roughly nine times real time without a GPU. See the [TS-1 characterization](../project/roadmap/cv-008-conversation-spaces/ds-005-voice-prompt-composition/characterization.md).

## Spoken language

The engine detects the language on every recording unless told otherwise, and that detection pass is a large share of the wait on a short prompt: TS-1 measured the same Portuguese clip at 12.2 s detecting and 7.6 s with an explicit hint, for an identical transcript. Settings → Voice therefore offers a spoken-language setting, persisted with the other channel-local preferences and defaulting to `Detect automatically` — a wrong hint transcribes the wrong language outright, so detection stays the safe default rather than a guess from the system locale.

The chosen language is captured when recording starts, alongside the destination draft key. Changing the setting mid-recording cannot alter how in-flight audio is transcribed. Only `auto` or a two-letter lowercase code crosses the boundary; the native side rejects anything else.

## Audio conversion

Captured audio is downmixed to mono and resampled to 16 kHz entirely in TypeScript. Downsampling is band-limited: a windowed-sinc kernel narrowed by the rate ratio low-passes and resamples in one pass, with kernels precomputed per output phase. Plain interpolation is not acceptable here — at the usual 48 kHz capture rate it folds everything above 8 kHz back into the speech band and measurably corrupts recognition.

## Frontend flow

```text
click microphone
  component absent   → install consent dialog → install → "ready" (no recording)
  component ready    → getUserMedia → MediaRecorder (limit 5:00) → stop
                     → decode → downmix → resample 16 kHz → PCM16 WAV (TypeScript)
                     → voice_transcription_transcribe
                     → append to draft[draftKey captured at start]
                     → editable text, manual Send
```

The destination draft key is captured when recording starts. If the visible destination changes before the transcript returns, the text is still appended to the original draft and a transient notice names where it landed. Existing draft text is preserved and separated from the transcript by a blank line. Cancel discards captured audio without transcription.

## Limits

| Limit | Value |
|---|---|
| Recording duration | 5 minutes |
| WAV bytes | 9.6 MB plus header slack |
| Transcript characters | 51,200 (Composer draft bound) |
| Language hint | `auto` or two lowercase letters |
| Transcription timeout | 10 minutes |
| Manifest bytes | 64 KiB |

## Non-goals

No streaming or partial transcripts, no voice commands, no Send-by-voice, no diarization, no translation or model rewriting, no persistent audio history, no network transcription, no Mirror Core involvement. The language setting selects a transcription language; it never translates, and it is never inferred from the system locale.

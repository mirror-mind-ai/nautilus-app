[< Refinement Workbench](../index.md)

# RS033 - Voice Fixes and Improvements

**Status:** active, four CRs captured and nothing built

## Framing

Opened by the Navigator on 2026-12-19: "Vamos criar uma nova RS focada em ajustes na feature de voz". It gathers the changes to dictation that were scattered: the voice component the Apple chip build does not have (CR326, moved here from RS016), the voice component Linux does not have (CV-016.DS-006, turned into a Change Request on the Navigator's word) and a second way to transcribe, through a service's API instead of a local component.

The voice feature today is a local `whisper.cpp` component, installed on request under the app's data, for macOS Intel and Windows. Each change here either gives it a platform it lacks or changes where the transcription is made. The numbering follows CR377, the last one taken after the refinement directories and every branch were listed.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 326 | [CR326](cr326-add-the-voice-component-to-the-arm64-build.md): Add the Voice Component to the arm64 Build | captured | moved from RS016 on 2026-12-19; the Apple chip build exists since alpha.36, so its blocker is gone |
| 378 | [CR378](cr378-voice-on-linux.md): Voice on Linux | captured | was CV-016.DS-006, a candidate; turned into a CR on 2026-12-19 |
| 379 | [CR379](cr379-transcribe-by-a-service-api-gemini-or-openai-whisper.md): Transcribe by a Service API, Gemini or OpenAI Whisper | captured | new; changes what the privacy text promises, so it needs a decision before a plan |
| 443 | [CR443](cr443-transcribe-voice-faster-on-windows-from-pull-request-57.md): Transcribe Voice Faster on Windows, from Pull Request #57 | captured | the Navigator, 2026-12-31: pull request #57 of @rodrigoimmaginario, taken up here for its decisions |

CR326 and CR378 give the local component to two more platforms. CR379 is of another kind: it adds a place where audio leaves the machine, and it is the one that needs the Navigator's decision before anything is planned.

[< Refinement Workbench](../index.md)

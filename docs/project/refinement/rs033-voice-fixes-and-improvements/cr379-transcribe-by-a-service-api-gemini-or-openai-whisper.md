[< RS033](index.md)

# CR379: Transcribe by a Service API, Gemini or OpenAI Whisper

**Status:** captured 2026-12-19; nothing built, and a decision is open
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, in this Journey: "Uma Nova CR: Voz via serviços de API do Google (Gemini) e OpenAi Whisper".

## Friction

Dictation works only through a local `whisper.cpp` component that a person installs, and that exists for two of the four builds (macOS Intel and Windows). On macOS with an Apple chip and on Linux there is no voice at all, and on the two platforms that have it the person downloads a program and a model before the first use. A transcription service answered by an API would work on every platform without a component.

## What Is Known

Read from the code and the documents, not tried.

- The boundary today is narrow by design: the frontend sends bounded 16 kHz mono PCM16 WAV bytes to the native side and receives text; the audio lives in one temporary file that is deleted on every path (`src-tauri/src/voice_transcription.rs`).
- `docs/architecture/voice-transcription.md` lists "no network transcription" among what the capability excludes, and `docs/privacy.md` tells the person: "the audio is transcribed on your machine by a local component. The audio is not sent to Software Zen or to a transcription service."
- So this CR does not add a provider beside another. It reverses a promise, and the texts that make it have to change with the code.

## Not Known

- **Which keys.** Whether a person's sign-in with OpenAI in the app (a ChatGPT account used through Pi) can call the Whisper transcription API, or only an API key can; the same for Gemini. Nothing in this CR has been read on that.
- **Where a key is kept** and how it is shown without being repeated, as the app's other keys are.
- **The shape of the choice:** local only, service only, or local with the service as the fallback, and whether the service is off until a person turns it on.
- **Limits and cost:** the audio size each API accepts against what the app bounds today, the price a person pays and where the app says it.
- **Refusals:** what the person sees when the key is wrong, the quota is out or the network is down.

## To Decide Before It Is Planned

1. **Is the service an option the person turns on, with the local component staying the default?** The recommendation is yes: the privacy text stays true for everyone who does not choose it.
2. **Gemini and Whisper together, or one first?** Each is its own client, key and set of refusals, so one first would be a smaller step.
3. **What is said at the moment of choosing,** in the app, in `docs/privacy.md` and in the architecture document: that the audio is sent to a third party, which one, and that Nautilus does not keep it.

## To Plan When It Is Pulled

After the decisions: the shape of the choice in Settings, the key path, one client behind the existing boundary (same bounded WAV in, text out, the temporary file still deleted), tests with a fake service for the success and each refusal, the privacy and architecture texts changed in the same commit, and a real call by the Navigator with a key of their own. CR326 and CR378 do not depend on this one, and this one makes them less urgent on the platforms it serves.

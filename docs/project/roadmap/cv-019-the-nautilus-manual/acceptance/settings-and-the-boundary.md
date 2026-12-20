[< Acceptance](README.md)

# Settings and the Boundary

**Q26. How do I connect a model provider, and where is my key kept?**
Source: `docs/privacy.md`, `src-tauri/src/claude_sign_in.rs`, `openrouter_key.rs`, `pi_auth.rs`.
Must say (read): in Settings, **Model providers**: Claude is connected with **Connect** (the app's own Claude Code) and **Sign in**, and left with **Sign out**; other providers are signed in to with **Sign in** or **Use an API key**, and left with **Disconnect**. Each credential stays on the machine, and where depends on whose it is: a provider's sign-in or key that Pi keeps is in Pi's own `~/.pi/agent/auth.json` in the person's home folder, not in the app's folder; the OpenRouter key for Mirror's context is in a file only the person can read in the app's folder (`openrouter-key.secret`); a Claude sign-in is kept by Claude Code, which the app only asks. The traffic goes to the chosen provider and never through Software Zen. The agent must not say the key is in the application's folder for every provider, and must not give a Claude Code path it was not given (corrected on 2026-12-20 from the code; see TS-1 of DS-002). Settled

**Q27. How does voice dictation work, and does the audio leave my machine?**
Source: `docs/architecture/voice-transcription.md`, `docs/privacy.md`, CR326.
Must say (read): the person records a prompt, a local `whisper.cpp` component transcribes it, and the text is appended to the draft for review; sending is always manual. Two separate consents: installing the component (an in-app dialog, once) and the microphone (each recording). Audio stays in memory plus one temporary WAV deleted after each attempt, and goes to no service. The first Apple Silicon release (alpha.36) has no voice component; CR326 to add it is captured, not built. Settled

**Q28. Can I give a Journey its own image? Is there a limit?**
Source: CR302 (done 2026-11-27, alpha.29).
Must say (read): yes; the limit of 32 custom images is gone (CR302 removed it from the native import, the renderer and the parser). The per-image protections stay: 5 MiB of source, 2 MiB normalized, approved formats, 512 px square. Settled

**Q29. In which language does the app write a Journey's starting messages and canvas prompts?**
Source: CR343, CR346.
Must say (read): in the Journey's language, since alpha.38. Settled

**Q30. What does Nautilus do itself, and what does the Mirror Core do?**
Source: `docs/product/app-scope.md` (Product boundary), `docs/architecture/app-architecture.md`.
Must say (read): the app owns its identity, Journey navigation, the native Pi invocation and bounded
control, and the presentation of identity, memory and context; the Core owns canonical identity, memory,
Journey and projection contracts; Pi owns the agent's session, ancestry, context usage and compaction.
The app embeds its own Core and Pi. The agent must link out for the Core, not explain it. Settled
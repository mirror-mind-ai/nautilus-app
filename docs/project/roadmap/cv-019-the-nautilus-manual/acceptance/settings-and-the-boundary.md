[< Acceptance](README.md)

# Settings and the Boundary

**Q26. How do I connect a model provider, and where is my key kept?**
Source: `docs/privacy.md`, CV-010.
Must say (read, for the second half): the key or the OAuth session stays on the machine, in the app's
folder. The first half (the steps in Settings) is to confirm.

**Q27. How does voice dictation work, and does the audio leave my machine?**
Source: `docs/architecture/voice-transcription.md`, `docs/privacy.md`, CR326.
Must say (read, for the second half): transcription is local, by an optional managed component; the
audio goes to no service. The component's installation and its presence in the Apple Silicon build are
to confirm.

**Q28. Can I give a Journey its own image? Is there a limit?**
Source: CR302.
Must say (to confirm): yes; CR302 was opened because the app refused the 33rd custom image, and the limit is expected to be gone; read the closure before saying so.

**Q29. In which language does the app write a Journey's starting messages and canvas prompts?**
Source: CR343, CR346.
Must say (read): in the Journey's language, since alpha.38.

**Q30. What does Nautilus do itself, and what does the Mirror Core do?**
Source: `docs/product/app-scope.md` (Product boundary), `docs/architecture/app-architecture.md`.
Must say (read): the app owns its identity, Journey navigation, the native Pi invocation and bounded
control, and the presentation of identity, memory and context; the Core owns canonical identity, memory,
Journey and projection contracts; Pi owns the agent's session, ancestry, context usage and compaction.
The app embeds its own Core and Pi. The agent must link out for the Core, not explain it.

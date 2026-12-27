---
covers:
  - docs/product/app-scope.md
  - docs/architecture/app-architecture.md
  - mirror-host/pin.json
  - src-tauri/src/pi_install.rs
  - src-tauri/src/app_intelligence.rs
  - docs/releases/v0.4.0-alpha.40.md
---

<!-- Claims that rest on a document alone: the division of what each part owns (docs/product/app-scope.md, "Product boundary").
     That the app carries its own Core was read in mirror-host/pin.json and the alpha.40 notes; that it installs its own Pi, in
     src-tauri/src/pi_install.rs. This page explains the Core no further: it links to the Core's own documentation. -->

# What the App Does and What the Core Does

## What does Nautilus do itself, and what does the Mirror Core do?

Three parts work together, and each owns something different.

- **Nautilus, this app,** owns its own identity, the navigation among your Journeys and the local workspace around them, the
  running of the agent on your computer with bounded control over it, and how your Mirror's identity, memory and Journey context
  are shown to you.
- **The Mirror Core** owns the canonical identity, memory and Journeys, and the contracts through which the app reads them. It
  is where your Mirror itself lives.
- **Pi,** the agent's engine, owns the agent's session, the ancestry of its transcript, how much context is in use, and
  compaction.

The app carries its own copy of the Mirror Core, pinned to a version (for the release this manual describes, a published
preview), and installs its own Pi on your computer, so it needs neither of them installed separately.

The models that answer your turns are called by Pi and the Core. The app calls a model by itself only for what its own screens
need, such as the line Activity shows under a name: a small model of its own, chosen in Settings, through your OpenRouter key.

How the Mirror Core works, and what it can do beyond the app, is documented by the Mirror project itself:
<https://github.com/mirror-mind-ai/mirror>. This manual does not explain it.

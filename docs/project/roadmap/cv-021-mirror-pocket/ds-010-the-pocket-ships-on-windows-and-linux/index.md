[< CV-021](../index.md)

# CV-021.DS-010 - The Pocket Ships on Windows and Linux

**Status:** 🔄 Built 2027-01-02. Released on Windows and Linux in v0.4.0-alpha.52 (2027-01-02); the Apple Silicon lane is not published for this release, and neither system has been run by its author. Captured and built at the Navigator's request, after the alpha.51 Windows and Linux routes were prepared and held: "Nao faz sentido publicar a release quando a funcionalidade que ela traz está desligada", and then "vamos alterar o app para liberar o funcionamento para windows e linux".

## Outcome

The build a person installs from the update channel carries the Mirror Pocket on every system the app ships for: the **Pocket** tab in Settings, a Door that opens on the person's word, and the phone's pages inside the app. DS-009 did this for macOS; this story removes the macOS-only rule.

## Why the rule existed, and why it goes

On 2026-12-31 the first version was planned for macOS alone, with nothing said about Windows and Linux in the app. On 2027-01-02 the Navigator reversed it: a release whose one feature is switched off for two of its lanes has nothing to deliver there, so the Pocket opens on all three.

## What changed

1. **The Door's address.** `door_address` gives an address to the development channel and to the user channel on every system, and never to the evaluation channel. The `cfg!(target_os = "macos")` condition is gone.
2. **The pages in the bundle.** `scripts/pocket_bundle.mjs` adds `pocket/` to the resources for every platform, and the build scripts build the pages first on every platform. `npm` is a `.cmd` file on Windows, so the script starts it through a shell there (`pocketBuildSpawn`).
3. **The manual, in English and Portuguese, and `docs/privacy.md`** stop saying the Pocket is macOS only.

Nothing else in the Door changes: pairing, read-only devices, request checks, the turn, the stop and the messenger's look are the ones validated on macOS.

## What is not proven

- **Nothing here ran on Windows or Linux.** The tests prove the rule (the address, the bundle configuration, the shell on Windows) and the CI of each system will run them, including building the pages as part of the installer build. Whether the Door opens, binds the port, serves the pages from the resources of an NSIS install or an AppImage, and reaches a phone has not been seen.
- **The window that sleeps.** What Windows and Linux do to a hidden window with a turn running is unmeasured; CR449 (RS048) is the defense and is not built.
- **The private network on those systems** (the person's own setup) is outside the app; the manual's steps were written on macOS.

## Validation (to be written when the build exists on each system)

Install the candidate, open Settings, see the **Pocket** tab, turn the Door on, and check that the phone reaches `/pocket/`, pairs and reads. One run per system, by the Navigator, on a rehearsal home.

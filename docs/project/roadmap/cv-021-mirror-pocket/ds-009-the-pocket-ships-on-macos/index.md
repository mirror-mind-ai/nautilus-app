[< CV-021](../index.md)

# CV-021.DS-009 - The Pocket Ships on macOS

**Status:** ✅ Done, 2027-01-02. Built and prepared in the alpha.51 candidate (`591f5875`); validated by the Navigator on the installed macOS build on 2027-01-02, and closed on that word. Merged into `main` with the CV-021 branch (`--no-ff`). Captured and built 2027-01-01 at the Navigator's request: "o objetivo agora é publicar uma release para o pocket funcionar em produção."

## Outcome

The build a person installs from the update channel carries the Mirror Pocket on macOS: a **Pocket** tab in Settings, a Door that opens on the person's word, and the phone's pages inside the app. Windows and Linux builds carry none of it. Until now the Door existed only where the Cargo feature `development-channel` was on, the tab only where the runtime channel was `development`, and the phone's pages were read from a path of the source checkout fixed at compile time, which no installed app has.

## What changed

Three things kept the Pocket out of an installed app, and each is now a rule with a test.

1. **The Door's address.** `door_address` gives an address to the development channel everywhere, to the user channel on macOS only, and to the evaluation channel never. The rule lives in one function, so a platform or a channel that should not have a Door has no address and `PocketControl` reports it `unavailable`.
2. **Where the pages are read from.** `pocket_root_from` reads `pocket/` from the app's resources when it has an `index.html`, and the repository's `dist-pocket` otherwise (a run from the sources). The macOS build puts the pages there: `scripts/pocket_bundle.mjs` builds them (`npm run pocket:build`), refuses to go on without the entry page, and hands `tauri build` a `--config` that adds `../dist-pocket/` as `pocket/`. Both routes that make a macOS build use it, `alpha:build` and `mirror_desktop_channel.mjs` build. Off macOS it adds nothing, and the base configuration that Windows and Linux share names no Pocket file.
3. **The tab.** Settings asks the native side whether the build has a Door (`pocket_status.available`) and shows the tab when it does, instead of when the channel is `development`. The window's own words stop calling it a preview for development builds.

The manual says it (Settings, and what stays on the machine), in English and Portuguese, and so does `docs/privacy.md`: the Door is off at every launch, listens on this computer only, and the publisher is not in the path.

## Choices made while building

- **One port for every build.** The development app and the installed app both use port 47615, so only one can hold the Door open; the second to try is told the port is taken. Separate ports would have made the private network's setting differ between the two apps. The manual says so.
- **The Pocket's pages are bytes in the bundle, not a download.** As decided on 2026-12-31: built into the package when it is made, served by the Door on its own origin, nothing fetched at run time.
- **Nothing else changes in the Door.** Pairing, read-only devices, the request checks, the turn, the stop and the messenger's look are the ones the Navigator validated on the development channel.

## What is not proven, and what would prove it

The Door has run on the development channel only, against a rehearsal home. What this story changes is which build has it, and where the pages are read from. Tests prove the rules (`door_address` by channel and system; the bundle's `pocket/` preferred, the repository as the fallback; the config on macOS only; both build routes calling the bundler; the tab by `available`). They do not prove that an installed app on macOS serves the pages from its resources and opens the Door on the production home. That is the validation below, on the installed build.

One open risk of the CV applies unchanged: a turn that runs more than five minutes with the window hidden may be suspended by macOS (see the CV's risks).

## Tests

- Rust (`pocket_door.rs`): the Door's address by channel, with the user build having it on macOS only; the pages read from the bundle, and the repository as the fallback. Three mutations, each broken by a test.
- Vitest, `src/tests/cv021Ds009PocketShips.test.ts` (7): the macOS bundle config and none elsewhere; the base configuration free of the Pocket; a missing build refused; both build routes calling the bundler; the Door reading the bundle; the tab by availability; the words no longer saying preview. Six mutations, each broken by a test (one survived the first version of the test, which looked at an import and not at the call; it now asks for the call).
- `cv021Ds003PocketSettings` now asserts the new wiring of the tab.

## Manual

Settings, "Can I read my Mirror from my phone?", and the chapter on what stays on the machine, each with its Portuguese pair and its `source:` hash; `docs/privacy.md` gains the section "The Mirror Pocket (macOS)".

## Validation (the Navigator, on the installed build)

This is the first time the Door runs in the app that is installed, on the production home, so the script starts with what to check before you turn anything on. The build is the alpha.51 DMG that `release_deploy.mjs prepare` produced, installed by you over the published app; nothing is published until you say so.

1. **Check the bundle before installing it.** The candidate is `~/.cache/worktrees/release-alpha-51/src-tauri/target/release/bundle/dmg/Nautilus for Mirror_0.4.0-alpha.51_x64.dmg`, sha256 `f2e7385f03707874c4c69e79fbfb6fa8af2789312ed172c08c3f05cb0b043ba4`. Run `shasum -a 256` on it, then `mkdir /tmp/a51 && hdiutil attach -nobrowse -readonly -mountpoint /tmp/a51 "<the dmg>" && ls /tmp/a51/"Nautilus for Mirror.app"/Contents/Resources/pocket; hdiutil detach /tmp/a51`. Expected: the hash above, then `assets` and `index.html`.
2. **Install and open it.** Expected: the app opens on your Mirror as alpha.50 did; Settings now has a **Pocket** tab, beside the others.
3. **Look before you open.** In **Pocket**, **Allow access from the phone** is off. `lsof -nP -iTCP:47615 -sTCP:LISTEN` prints nothing.
4. **Open the Door.** Turn it on. Expected: the switch is on, and the same `lsof` command shows the app listening on `127.0.0.1:47615` only.
5. **Reach it from the phone.** `tailscale serve 47615` in the foreground; on the phone open the address it printed followed by `/pocket/`. Expected: the pairing screen. This is the step that proves the pages come from the app's resources.
6. **Pair and read.** Get a code, pair, open a Journey and a persona. Expected: the messenger's home and chat, with your Journeys as the window shows them, read-only.
7. **Write and stop.** Allow writing for the phone; send `Responda só: olá do pocket`; start a long turn and stop it. Expected: what you validated on the development channel.
8. **Close it.** Turn the Door off, Ctrl+C the `tailscale serve`. Expected: `lsof` prints nothing, and `tailscale serve status` shows no configuration. Quit and reopen the app: the Door is off.

The story is ready if 1 to 8 pass.

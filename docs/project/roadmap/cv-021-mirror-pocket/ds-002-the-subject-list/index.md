[< CV-021](../index.md)

# CV-021.DS-002 - The Subject List

**Status:** 🔄 In progress since 2026-12-31, the Navigator's word ("Comece a DS-002 do CV-021"). Built test first in `cv-021-mirror-pocket`; waiting for the Navigator's validation on the phone.

## Outcome

On the development channel, pointed at a test home, the phone opens the Mirror Pocket client and sees the Journeys and personas of that home, with a mark on those with a running turn. The route is `GET /pocket/api/v1/subjects`, returning `{ journeys: [{ id, name, running }], personas: [{ id, name, running }] }`. Only that route exists, and the server listens only on `127.0.0.1` on a fixed port recorded in this story once chosen.

## Acceptance

- The phone shows the list from the test home with running marks.
- A build of the user channel does not start the server (`RuntimeChannel::Development` only), checked by a test and by `lsof` on that port.
- The server refuses any address other than loopback.
- This story is not released alone; it travels with DS-003.

## Tests

Rust unit tests: serialisation of the list, refusal to start outside the development channel. Vitest: the list screen. As built: 12 tests in `pocket_door` (channel, loopback, list, files, a real server on a throwaway port) and 8 in `src/tests/cv021Ds002PocketSubjectList.test.tsx`.

## As Built

- **Port: `47615`**, on `127.0.0.1` only (`POCKET_DOOR_PORT` in `src-tauri/src/pocket_door.rs`). It was free on the development machine when chosen.
- **The Door** is `src-tauri/src/pocket_door.rs`, an `axum` 0.8 server started from the app's `setup` on the Tauri runtime. `door_address` gives an address for `RuntimeChannel::Development` only; the user and evaluation channels return before binding. A middleware answers only loopback peers (`403 loopback_only` otherwise), in addition to listening on loopback.
- **The list** reads what the window reads, without the window: the Journey tree from the home's `journey-registry.json` (flattened depth first, in the tree's order), the personas from `list_personas` (a persona with no name shows its id), and the running mark from the Pi process registry (an entry in open execution, matched by the subject key, so a persona's key never marks a Journey of the same id). Both reads take the app's command guard, off the async threads.
- **Errors** keep the handoff's shape `{ "error", "message" }`: `503 subjects_unavailable` when a read fails, `404 not_found` for any other route, `405` for a write to the list.
- **The Pocket** is its own Vite entry, `src/pocket/` with `vite.pocket.config.ts`, built by `npm run pocket:build` into `dist-pocket/` (ignored by Git). The desktop bundle does not change. On the Development channel the Door serves that build from the repository under `/pocket/`; without it, `/pocket/` answers `404 pocket_not_built` naming the command. How a release carries the build is left to DS-003, which is the first story that can ship.
- **New Rust dependencies:** `axum` 0.8 (`http1`, `tokio`, `json`, no default features) and `tokio` with `net`, `fs`, `rt`, the version already in the tree. The lockfile gained `axum`, `axum-core`, `matchit`, `httpdate`, `serde_path_to_error` and `tokio-macros`; `hyper` stayed at the locked version.
- The Pocket's words are in English, as the app's are; the Portuguese of the Pocket waits for the app's language setting to reach it.

## Validation (the Navigator)

1. Open the dev app from the worktree, bound to the test home `cv021-pocket`, after building the Pocket:

   ```
   cd ~/.cache/worktrees/cv-021-mirror-pocket && npm run pocket:build && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:$HOME/.cargo/bin" HOME="$HOME" npm run tauri:dev
   ```

2. On the computer, `curl http://127.0.0.1:47615/pocket/api/v1/subjects` answers the list.
3. Check what the private network already serves with `tailscale serve status`, then expose the Door in the foreground with `tailscale serve 47615` (Ctrl+C ends it). Never `tailscale funnel`, which opens it to the internet.
4. On the phone, inside the private network, open the address `tailscale serve` prints, followed by `/pocket/`. The list shows `Meu Mirror` and the home's personas.
5. Start a turn in the window and bring the phone back to the page: the subject shows `Running` until the turn ends.

## Manual

No change to what a person sees in a user build. The manual is not touched by this story.

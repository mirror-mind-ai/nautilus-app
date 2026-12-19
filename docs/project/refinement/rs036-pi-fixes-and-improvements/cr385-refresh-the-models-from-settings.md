[< RS036](index.md)

# CR385: Refresh the Models From Settings

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator chose to offer the person a way to ask the app for newer models.

## Friction

A model a provider published after the last turn on that provider is not in the Settings list, because the app reads the stored catalog offline and nothing asks Pi to refresh it.

## Evidence Read on 2026-12-19

Read in code and files, not run in a turn.

- The Claude models of the `claude-bridge` provider come from `getModels("anthropic")` (`mirror-host/anthropic/provider/src/index.ts:136`), the catalog compiled into the pinned Pi (1.4.0, generated 2026-10-21). That catalog lacks `claude-fable-5-2`, which pi.dev lists (catalog modified 2026-12-18) and which this machine's `models-store.json` holds.
- The other providers of Pi overlay the pi.dev catalog on the built-in one (`remote-catalog-provider.js`): in RPC mode at start, at most every four hours, and only for a provider with a credential; `pi update --models` forces it. The app lists models with `PI_OFFLINE=1` (`agent_settings.rs:114`), so it reads only what was already stored.
- The npm latest of Pi was 1.10.0 on 2026-12-11; the app pins 1.4.0.
- `pi update` without a target updates Pi itself. In the app's pinned folder that would bypass the lockfile and the receipt the app checks, so it is not offered.

## Not Known

Where the control sits in Settings; how the person is told what changed; whether a refresh needs a credential check first, since Pi refreshes only providers that have one.

## To Plan When It Is Pulled

A control in Settings that runs `pi update --models` with the app's own Pi and its clean environment, then reloads the list and says what was added or that nothing changed, and says plainly when it fails offline. It never runs `pi update` for Pi itself. Test first.

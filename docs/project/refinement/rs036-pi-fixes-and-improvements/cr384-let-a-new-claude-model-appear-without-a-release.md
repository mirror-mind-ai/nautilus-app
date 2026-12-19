[< RS036](index.md)

# CR384: Let a New Claude Model Appear Without a Release

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when asked to confirm that new models appear only with a newer Pi: the suspicion holds for the Claude Code path.

## Friction

A person with Claude Code does not see a model Anthropic published until the app carries a Pi whose compiled catalog has it, and a new model serves 200K of context until someone measures it into `MEASURED_ONE_M`.

## Evidence Read on 2026-12-19

Read in code and files, not run in a turn.

- The Claude models of the `claude-bridge` provider come from `getModels("anthropic")` (`mirror-host/anthropic/provider/src/index.ts:136`), the catalog compiled into the pinned Pi (1.4.0, generated 2026-10-21). That catalog lacks `claude-fable-5-2`, which pi.dev lists (catalog modified 2026-12-18) and which this machine's `models-store.json` holds.
- The other providers of Pi overlay the pi.dev catalog on the built-in one (`remote-catalog-provider.js`): in RPC mode at start, at most every four hours, and only for a provider with a credential; `pi update --models` forces it. The app lists models with `PI_OFFLINE=1` (`agent_settings.rs:114`), so it reads only what was already stored.
- The npm latest of Pi was 1.10.0 on 2026-12-11; the app pins 1.4.0.
- `pi update` without a target updates Pi itself. In the app's pinned folder that would bypass the lockfile and the receipt the app checks, so it is not offered.

## Not Known

Whether the extension API lets the provider register its models after start, or only at activation; whether the pi.dev catalog may be read without a credential and what it says about privacy (a request to pi.dev from the person's machine, which `docs/privacy.md` would have to name); or whether asking Claude Code itself for the models it accepts is the better source.

## To Plan When It Is Pulled

A spike first, to answer the Not Known with a measurement, then the smallest source that adds a model to the picker with its 200K default, test first. The 1M measurement stays a separate, manual step.

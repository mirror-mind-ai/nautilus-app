[< RS034](index.md)

# CR434: Let a Mirror Be Made in the Terminal's Folder

**Status:** done 2026-12-28, merged as `f89b2424` (RS034 Turn 1); the release app's behaviour read in the test, not seen running
**Difficulty (estimated):** small: one rule out of the host, one refusal moved to the native side
**Driver:** Navigator
**Delivery:** RS034 Turn 1, commit `ea46f301`, merged as `f89b2424`
**Requested:** by the Navigator on 2026-12-28, while validating CR370: the app refused a folder with "That folder belongs to the terminal Mirror's homes. Choose another folder." and, asked why the rule exists, "Essa é uma regra que pode confundir usuários que, como eu, querem centralizar as várias minds do mirror que tem no seu computador. Eu prefiro retirar a regra da criação e deixar só a recusa de abrir no build de dev."
**Manual:** none: no page names the rule.

## Friction

Creating a Mirror refused any folder with a `.mirror-minds` segment in its path. The rule came with creation in CV-010.DS-005 slice 3a (2026-10-29), when that folder held the Python homes, which the new app must never touch. Today the production home there is a TypeScript home, and a person who keeps all their Mirrors in one place is told, in words about "the terminal Mirror", to go elsewhere.

## What Is Built

- `createMarkedHome` in `mirror-host/host.mjs` no longer refuses a `.mirror-minds` path. Its other refusals stay: a path that exists, a parent through a symlink, a folder inside a git repository.
- A development or evaluation build still refuses such a path, now also for creation: `create_mirror_home` asks `adoption_channel_refusal` before anything is made, as inspecting and adopting a home already did. The release app may make a Mirror there.
- The sentence for the removed reason is gone from `mirror_host_bridge.rs`.
- `scripts/dev_ts_home.mjs`, the developer's own script, keeps its rule: it is a tool of this repository, not the app.

## Falsifier

A development build makes or binds a home under `.mirror-minds`, or the release app still refuses one. Either reopens this CR.

## Verified

The host test now creates a home under `.mirror-minds`, which was red before the change. The native test reads that `create_mirror_home` asks the channel before it creates. Not seen: a development build refusing the folder, because the test build is the user channel; the refusal itself is the one adoption already used.

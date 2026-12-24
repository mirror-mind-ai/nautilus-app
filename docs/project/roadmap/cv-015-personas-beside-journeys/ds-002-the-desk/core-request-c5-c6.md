[< CV-015.DS-002](index.md)

# Request to the Mirror Core: Persona Desks (C5 and C6)

**From:** the Journey `mirror-desktop` (Nautilus App), CV-015.DS-002, TS-1.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-21, with DS-002's plan. Amended the same day, while building TS-3: `listPersonas` carries
`deskPath` too, which the shared-root proposal needs.
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives
the word there. Nothing in the Core was touched from the app's Journey.

## Why the Core is asked

A persona now holds a conversation of its own (RS012, merged into the Core's `main` as `18db7eb5`, not
released). DS-002 gives that conversation a desk: a folder outside the Mirror home where the persona's
turns run, and a briefing that says how the desk works, read only there. The exploration settled that
the briefing lives in the Core, as a Journey's does, and proposed that the Core record each desk's path,
as it records a Journey's `project_path`, so a rehearsal home or a dev build never sets up
production's desks.

## The two changes

| # | Change | Today, on the Core's `main` at `074072bb` |
|---|--------|--------------------------------------------|
| C5 | A persona briefing: an identity layer `persona_briefing`, keyed by the persona's id. `readPersonaBriefing(dbPath, { persona })` answers `{ persona, content, updatedAt }` (empty content and null `updatedAt` when none; `unknown_persona` when no persona has the id). `writePersonaBriefing(dbPath, { persona, content, expectedUpdatedAt })` writes it whole, refusing an unknown persona, empty content, and a read that is no longer current (`expectedUpdatedAt` null meaning "none yet"). `mirror identity set persona_briefing <id>` refuses an id no persona has. On a turn that holds the persona (CR237), the context carries `persona_briefing/<id>` right after `persona/<id>` on a full load, and again on a delta only when new or revised, by fingerprint as the persona's prompt is. Never on a Journey turn, never for a persona the doorman routes, never on a turn with neither subject. `deletePersona` deletes the row and `previewPersonaDeletion` counts it. | No such layer. `identity set` accepts any layer and guards only `journey` and `persona` keys (`ts/src/identity/identityKey.ts`). `loadMirrorContext` adds `persona/<id>` and `journey/<id>` (`ts/src/mirror/context.ts`); the delta tracks persona prompts under `doorman_personas` (`ts/src/mirror/doorman.ts`). Older homes hold a metadata `briefing` on some personas that nothing reads (`personaCalls.ts` says so). |
| C6 | A desk path per persona: a metadata key `desk_path` on the persona row. `setPersonaDesk(dbPath, { persona, deskPath, expectedUpdatedAt })` records it after checking an absolute path to an existing folder, not the Mirror home or inside it, and not the desk of another persona of the same home; it refuses a stale read with `persona_changed`. `readPersona` answers `deskPath` (null when none), and `listPersonas` answers it for each persona, so the host can propose a new desk beside the others with one call. `updatePersona` keeps the key. It goes with the row when the persona is deleted; the folder itself is never touched. No default is computed: the host proposes the folder and the Core records it. | `readPersona` answers id, name, description, prompt, keywords, default model, inheritance and `updatedAt`; `updatePersona` keeps every metadata key it does not write (`ts/src/persona/personaCalls.ts`). |

The CV's C6 line said "with a home-relative default". The app's plan (D2) asks the Navigator to read
it as above, with the default proposed by the host per home, because a default computed in the Core
would put desks inside the home or name one machine-wide folder for every home.

## Acceptance, as the app will check it

```text
Given an existing persona with no briefing
When readPersonaBriefing is called
Then it answers empty content and a null updatedAt

Given that persona
When writePersonaBriefing writes a text with expectedUpdatedAt null, and then again with the updatedAt it answered
Then both are kept, and a third write with the first updatedAt is refused and changes nothing

Given an id no persona has
When the briefing is read or written, by a call or by `mirror identity set persona_briefing <id>`
Then it is refused and nothing is written

Given a conversation held to that persona
When deliverMirrorContext runs a full turn
Then the context carries persona/<id> and then persona_briefing/<id>
And a delta carries the briefing again only after it was revised

Given a Journey turn, a turn with no subject, or a persona routed by the doorman inside a Journey
When deliverMirrorContext runs
Then no persona_briefing section is in the context

Given an existing persona and an existing folder outside the home
When setPersonaDesk records it
Then readPersona answers it as deskPath, listPersonas carries it for that persona, and updatePersona leaves it as it was

Given a relative path, a missing folder, the home or a folder inside it, or another persona's desk
When setPersonaDesk is called with it
Then it is refused and nothing is written

Given a persona with a briefing and a desk
When it is deleted
Then the preview counts the briefing, the deletion removes the briefing and the desk path, and the folder stays

Given every existing persona, conversation, doorman and deletion path
When the Core's suites run
Then they pass unchanged
```

## What the app needs back

- The commit on a branch cut from the Core's `main` at `074072bb` (or later), for the app's dev pin.
- The exact names of the calls, fields and refusals, if any differ from the above.
- The Core's gates, run in a clean environment with a throwaway `HOME`, with the standing
  `ts/test/runtime/diagnose.test.ts:320` failure on Node 24.6.0 named if it is still the only one.

## Boundaries

- Additive: `DESKTOP_API_VERSION` stays 1; no migration (a new layer and a new metadata key need no
  schema change); every existing call keeps its meaning.
- No release, no tag, no push: the branch merges into the Core's `main` with `--no-ff` when the
  Navigator closes it, and goes out in the one release after C10 (Navigator, 2026-12-21).
- The legacy metadata `briefing` is neither read nor migrated.
- The two writes go through `openLiveWriteDatabase`, which CR233 reshaped; its driver should hear of
  them, with the notice about CR236 still unsent.

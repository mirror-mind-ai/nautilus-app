[< RS045](index.md)

# Request to the Mirror Core: A Persona Called in a Persona's Conversation (C12) and A Persona's Id Changed (C13)

**From:** the Journey `mirror-desktop` (Nautilus App), RS045, Turn 4, for CR422 and CR423.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-26. **Answered:** 2026-12-26, by the Core, in the preview `0.45.0-next.3` (see "The Core's Answer" at the end).
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives the word there.
Nothing in the Core was touched from the app's Journey. The Core was read, not run, on its `main` at `d41b97fb`
(the merge of `release/v0.45.0-next.2`).

Two changes, one request, so that one Core preview carries both: the app's Turns 5 and 6 wait for the same release.

## C12: A persona named for one turn of a persona's own Conversation

### Why the Core is asked

In a persona's conversation the person wants to say `@other-persona` and have that persona answer that one message, with the
conversation in front of it. The next message goes back to the persona the conversation is held to. In a Journey's
conversation this already works (C11); in a persona's it cannot, for two reasons found in the code:

- `deliverMirrorContext` (`ts/src/mirror/deliverContext.ts`) refuses `namedPersona` whenever `personaId` is present
  (`namedPersona !== null && ... personaId !== null` is `invalid_request`), written for C11 so that a held turn routes nothing.
- The doorman (`ts/src/mirror/doorman.ts`, `runDelta`) decides the turn's persona with `heldPersona` first and `namedPersona`
  second, so even if the call were let through, the held persona would win. The briefing and the panorama are already
  delivered only when the turn's persona is the held one (`persona === heldPersona`), which is the part this change keeps.

### The change

| # | Change | Today, on the Core's `main` at `d41b97fb` |
|---|--------|---------------------------------------------|
| C12 | **A persona named for one turn of a Conversation held to another persona.** `deliverMirrorContext` accepts `namedPersona` beside `personaId`. `personaId` still has to be the persona the Conversation is held to (`assertHeldPersona`, `persona_mismatch`), and `namedPersona` still has to be a persona the home keeps (`unknown_persona`, refused before any write). On the turn, the persona that answers is the named one and no routing call is made; its section is delivered when the Conversation does not hold it yet or holds an older text, as for C11. The held persona's briefing and the panorama are **not** delivered on that turn (they stay the held persona's own). The Conversation stays held to `personaId`: `conversations.persona`, the held marker in its metadata and the learning pass (CR241, which files a held Conversation's memories under the held persona) do not change. The routing ledger gets no row for the turn, and what the Core records of the turn's persona says its source was `named`. A `namedPersona` equal to `personaId` is an ordinary held turn. A request without `namedPersona` is answered exactly as today. | `namedPersona` with `personaId` is `invalid_request`; `runDelta` puts `heldPersona` before `namedPersona`. |

The turn after a named one carries `personaId` alone again, and the Conversation's own persona answers. Whether its section, its
briefing and the panorama are delivered again was left to the Core; it kept the doorman's rule of not repeating (see the answer).

### Acceptance, as the app will check it

```text
Given a Conversation held to coach, on an ordinary turn
When deliverMirrorContext is called with personaId coach and namedPersona strategist
Then the delta's line says "persona: strategist", the strategist's section is delivered if not held yet,
the router is not called, and neither coach's briefing nor the panorama is delivered

Given the same Conversation, on its first turn (full load)
When deliverMirrorContext is called with personaId coach and namedPersona strategist
Then the folder carries the strategist, no Journey layer, and the router is not called

Given the turn after, with personaId coach alone
When deliverMirrorContext is called
Then coach answers and the line delivered says so; her section, briefing and panorama are not repeated when the
Conversation already has them and they did not change

Given namedPersona with an id that is not a persona, beside personaId
When deliverMirrorContext is called
Then it is refused with unknown_persona and nothing is written

Given namedPersona beside a personaId the Conversation is not held to
When deliverMirrorContext is called
Then it is refused with persona_mismatch, as today

Given namedPersona equal to personaId
When deliverMirrorContext is called
Then the turn is exactly a held turn of that persona

Given a turn answered by a named persona, and the Mirror's learning pass over the Conversation
When the memories of that turn are read
Then they are filed under coach, the persona the Conversation is held to

Given a turn with namedPersona beside personaId
When the ledger is read
Then it has no persona-routing row for that turn, and the persona of the session is the named one

Given a request with no namedPersona, with journeyId or with personaId
When deliverMirrorContext is called
Then the answer and the writes are exactly today's
```

### What the app does with it

The Rust turn's `context_request` (`src-tauri/src/mirror_context.rs`) adds `namedPersona` to a persona's request when the
message begins with `@` and an id the persona list keeps (`turnNamedPersona`, `src/domain/personaChoice.ts`, which today leaves
the mention as text in a persona's place). The answer is signed by the persona the Core delivered. The app also keeps the called
persona from writing at the desk (CR422, decision 4): that is the turn's tools and briefing on the app's side, not the Core's.

## C13: A persona's id changed in one act

### Why the Core is asked

A persona's name can be edited (`updatePersona`); its id cannot. The Core's persona calls (`lib/desktop.js`) are
`listPersonas`, `readPersona`, `createPersona`, `updatePersona`, `previewPersonaDeletion`, `deletePersona` and the briefing's
two, and none changes an id. A persona whose id is wrong can only be made again and deleted, which leaves its history under an
id the list no longer shows and starts the new persona with none.

### The change

| # | Change | Today, on the Core's `main` at `d41b97fb` |
|---|--------|---------------------------------------------|
| C13 | **A persona's id changed, and its name with it when asked, in one act.** Two calls, as for deletion and for a Journey: `previewPersonaRename({ persona, newPersona, name? })` reads and answers what would move, with a digest, and `renamePersona` takes the digest back, refuses with `persona_changed` when the home no longer matches it, and under one immediate transaction moves every record that names the persona by id, behind a verified backup (the same verified backup `deletePersona` takes) whose path it answers. It changes nothing, or everything. | No call changes an id. `deletePersona` keeps history under the old id and deletes the machinery. |

What names a persona by id today, taken from `PERSONA_DELETION_INVENTORY` and `readPreview` in
`ts/src/persona/personaDeletion.ts`, which the rename's own inventory should be checked against the schema by the same test:

| Where | Today's deletion | The rename |
|-------|------------------|------------|
| `identity` row, layer `persona`, key | deleted | key becomes the new id |
| `identity` row, layer `persona_briefing`, key | deleted | key becomes the new id |
| `identity_descriptors`, `identity_integrations`, layer `persona` | deleted | key becomes the new id |
| `_ext_bindings` with `target_kind = 'persona'` | deleted | `target_id` becomes the new id |
| `conversations.persona`, and the held marker in a Conversation's metadata | kept | both become the new id |
| `memories.persona` | kept | becomes the new id |
| `runtime_sessions.persona`, and the global sticky default | kept, sticky cleared | both become the new id |
| a Journey's `default_persona` | cleared | becomes the new id |
| another persona's `inherits_from` naming it | refuses (`persona_has_heirs`) | becomes the new id |

Not read, for the Core to settle: where the desk path of a persona (RS013) is kept and whether it names the id; whether the
doorman's per-session record of which persona section a Conversation holds is keyed by the id; any `ext_*` column that holds a
persona id (deletion assumes none).

Refusals, each with its own reason so the app says each in a sentence: a new id that is not a valid persona id (the same
rule `createPersona` applies, with the reserved prefix), one that is already taken, one equal to the persona's own, a persona the
home does not keep (`unknown_persona`), and `persona_changed`. A change of name alone stays `updatePersona`; when the call is
asked for the name too, the name changes in the same transaction.

Decisions behind it, taken as the CR proposes and to be confirmed by the Navigator before this request goes to the Core:

- **Heirs follow.** A persona that inherits from the one renamed gets its `inherits_from` updated by the call. Refusing, as
  deletion does, would make the rename impossible for every persona that has an heir. CR205 keeps `inherits_from` read-only for
  the person; this call is the one writer of it besides creation.
- **No merge.** A new id that is taken is refused. `strategist` into `estrategista` stays a separate request if it is wanted.
- **The desk folder is the app's.** `~/Mirror Personas/<id>` is a plain folder the Core never touches.

### Acceptance, as the app will check it

```text
Given a persona with a held Conversation, memories, a briefing and an heir
When previewPersonaRename is called with a free, valid new id
Then it answers the counts of each place above, the heirs, and a digest

Given the preview's digest
When renamePersona is called
Then a verified backup exists at the path it answers, and afterwards the persona, its briefing, its Conversations, memories,
runtime sessions, descriptors, integrations and bindings are under the new id and under no other,
the heir's inherits_from names the new id, and a Journey's default_persona that named it names the new id

Given the same persona
When listPersonas and readPersona are called after the rename
Then the persona is listed once, under the new id, with its prompt, description and routing keywords unchanged

Given a new id that is invalid, taken, the persona's own, or a persona the home does not keep
When either call is made
Then it is refused with its own reason, and nothing is written, the backup included

Given a home that changed after the preview
When renamePersona is called with the old digest
Then it is refused with persona_changed and nothing moved

Given a rename interrupted after the backup and before the commit
When the home is read
Then no record names the new id, and the old persona is as it was

Given a rename of one persona
When any Journey's own data is read
Then it is unchanged, except a default_persona that named the persona
```

### What the app does with it

The persona's form lets the id be changed, behind a confirmation that names what moves and the backup, and refuses while the
persona is working. After the Core answers, the app moves what it keeps under the old id: the subject key `persona--<id>`
across the Desktop catalog, the turn journal, the outbox, Pi's sessions and the composer drafts, `persona-choices.v1.json`,
`persona-carries.v1.json`, the persona's image, the order and last-worked marks. That is the app's side (Turn 6) and is not asked
of the Core.

## Delivery

One Refinement Story in the Core, proposed as "Calling and Renaming Personas", with two Change Requests numbered by the Core
when captured: C12 and C13. Each is built test first on a short branch cut from the Core's `main`, with the Core's gates in a
clean environment, merged with `--no-ff` when the Navigator closes it, not pushed. The app pins a branch commit as a dev pin to
build against it (Turns 5 and 6); the Core preview that carries both, and the official pin in the app, are their own act.
C12 is the smaller and independent of C13, so the Core may take it first.

## The Core's Answer (2026-12-26)

The Core built both, as CR247 (C12) and CR248 (C13), and published the preview **`mirror-mind@0.45.0-next.3`** under the npm tag
`next` (`latest` and `stable` stay 0.44.2). No migration; `DESKTOP_API_VERSION` stays 1. The Core downloaded the tarball and
recomputed its hashes and checked the provenance.

| Pin | |
|-----|---|
| version | `0.45.0-next.3` |
| commit | `18a1fdc4d3880fa43edac197fe72d0397463dcbe` (merge of PR #87, tag `v0.45.0-next.3`) |
| tarball | `https://registry.npmjs.org/mirror-mind/-/mirror-mind-0.45.0-next.3.tgz` |
| sha256 | `13d7b64f58d493b47282fef0f0541ad8905ab3614c29973ce3b9c3a86cc63504` |
| integrity | `sha512-JJrhzhzf2R39RyAnfmJYuwqHr4nWqi3jryWf3gw2u1IgMehPOPJbx10MEIKHrsOHYiQwsmDOJIFjrJFheE+DVw==` |

**C12 as built.** `namedPersona` is accepted beside `personaId`; `personaId` stays the persona the Conversation is held to
(`persona_mismatch`); an unknown `namedPersona` is `unknown_persona` before any write; the named persona answers with no routing
and without the held persona's briefing or panorama; the Conversation stays held and the learning files under the held persona;
`namedPersona` equal to `personaId` is an ordinary held turn. Two differences from this request, decided by the Navigator:

1. The turn after, with `personaId` alone, does **not** repeat the held persona's section, briefing or panorama when the
   Conversation already has them and they did not change (the doorman's rule of not repeating). The line delivered names who signs.
   If the Conversation's first turn was a named one, they arrive on the first held turn.
2. The origin `named` is **not recorded** anywhere. What exists is the absence of a routing row in the ledger and the session's
   persona, which is the named one: the `persona` field of the answer is what signs the turn.

**C13 as built.** `previewPersonaRename({ persona, newPersona, name? })` and
`renamePersona({ persona, newPersona, name?, expectedDigest })`. **The field is `newPersona`, not `newId`.**

- The preview answers `persona`, `newPersona`, `name`, `heirs`, `moved` (a count per place), `journey_defaults`, `sticky_default`
  and `digest`; the digest covers the new id and the name, so a preview is good for one destination only. The receipt has
  `renamed`, `persona` (already under the new id, as `readPersona` reads it) and `backup { path, sha256, sizeBytes }`.
- Refusals, all before any write and any backup: `invalid_request`, `invalid_persona_id` (the reserved prefix `persona--`
  included), `invalid_name`, `unknown_persona`, `persona_id_unchanged`, `persona_exists`, `persona_id_in_use` (only history or a
  safe reference holds the id; the message lists the places), `persona_changed`, `backup_failed`.
- What follows the change: the persona, its briefing, descriptors, integrations, bindings, `conversations.persona` and the held
  marker, memories, runtime sessions (the sticky default included), the Journeys' `default_persona` and the heirs'
  `inherits_from`. Heirs follow, they do not refuse.
- What stays as it was: messages, titles, summaries and memory texts, and the doorman's maps (`doorman_personas` and
  `doorman_persona_briefings`); so the first turn under the new id delivers the section and the briefing again, under the new
  id's header. That is not an error.
- No merge: an id that any place holds is refused, a deleted persona's history included.
- The desk: `desk_path` goes with the row unchanged; the Core never touches the folder. If the app moves it, it calls
  `setPersonaDesk` with the new id and the receipt's `updatedAt`.
- `ext_*` tables are not swept, as in deletion.
- Known limit: a home that seeds personas from files recreates the old id at the next `mirror seed`.

**The pin in the app** (`pin.json`, `requireReleasedCore`, preflight, suite and cargo) is the Navigator's act with this Journey,
after Turns 5 and 6 are validated. The Core did not touch the app.

Consequences for the app's CRs: CR422's acceptance reads "the line delivered says who signs" in place of a repeated section, and
CR423's form calls the Core with `newPersona`, handles each refusal above in a sentence, and, when it moves the desk folder,
calls `setPersonaDesk`.

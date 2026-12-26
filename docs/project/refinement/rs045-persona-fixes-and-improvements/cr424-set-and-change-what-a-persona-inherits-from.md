[< RS045](index.md)

# CR424: Set and Change What a Persona Inherits From

**Status:** dismissed 2026-12-26 by the Navigator, who judged it does not make sense now: nothing was built. The read of 2026-12-24 stands: `inherits_from` only declares and guards deletion, and no turn reads it. Before anything is
**Difficulty (estimated):** small to large, depending on the answer to the first decision below: a field in two Core calls and the persona form if it only declares; more if it changes what a turn receives; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-24, working on the cleanup of the Mirror's personas: to define or change who a persona inherits from (`self`, `ego`, and so on).
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, in the same commit as the build.

## Friction

A persona carries an `inherits_from` in its metadata, set when the personas were seeded (a persona declared `inherits_from: ego`).
The person cannot see or change it from the app: the persona form has image, name, description, routing keywords and prompt,
and the Core's calls refuse it, on purpose. `updatePersona` writes only `name`, `prompt`, `description` and `routingKeywords`
(CR205 "keeps `inherits_from` read-only"); `createPersona` makes a persona that inherits from nothing; the app's own tests pin
the refusal of an `inheritsFrom` in either request. The only place the field is honoured is the one that gets in the way:
deleting a persona is refused while another persona's `inherits_from` names it.

## What Was Found, And Why It Comes First (2026-12-24, read, not run)

In the Core's TypeScript source `inherits_from` appears in `seedYaml.ts` (written from the YAML), in `personaCalls.ts`
(`readPersona` answers `inheritsFrom`), in `inspectPersona.ts` (shown) and in `personaDeletion.ts` (the heirs that refuse a
deletion). I did not find any place where the context of a turn reads it: `doorman.ts` mentions "inheritance" only to say
a turn's persona is never the session's by inheritance, which is another thing. A persona's section is added over the Mirror's
identity layers whatever the field says.

So, as far as that reading goes, **today the field declares and guards, and changes nothing a turn receives**. That has to be
settled before a way to edit it is built, because editing a field that does nothing would be a control with no effect.

## Decisions This Asks Of The Navigator

1. **What does inheriting do?** Three possible answers, and the CR does not choose:
   - **Only declare.** The field says where a persona comes from (`self`, `ego`, another persona) and keeps guarding deletion.
     Small: the calls take it, the form shows it. The person can see and fix what the cleanup needs to see.
   - **Compose.** A persona that inherits from another persona (or from a layer) receives that layer or persona's text in its
     section, before its own. Larger: a Core change in how the context of a turn is built, with its own tests and a measurement
     that no other persona's context changes.
   - **Something else the Navigator means.** The request said "self, ego, etc", which suggests the layers of identity, and the
     CR has not assumed more.
2. **What can be inherited from?** The layers (`self`, `ego`, and which others), another persona, none. The Core decides what is
   valid and refuses the rest.
3. **Cycles and heirs.** A persona cannot inherit from itself or from one that inherits from it; and changing what a persona
   inherits from, or its id (CR423), must keep the heirs consistent.

## What Is Wanted (once the first decision is taken)

- The Core's `updatePersona` and `createPersona` accept `inheritsFrom` (a valid layer or persona, or none), checked by the Core
  with its own refusals (unknown target, itself, a cycle), and `readPersona` already answers it.
- The persona form shows what a persona inherits from and lets it change, in the person's words, with the refusal said in a
  sentence.
- The app's tests that pin the refusal of `inheritsFrom` change with it.

## Read Before Capturing (2026-12-24), Not Run

- `src-tauri/src/persona_admin.rs`: `WRITABLE` has no `inheritsFrom`; the tests pin `persona_update_call` and
  `persona_create_call` refusing it as malformed.
- The Core's `personaCalls.ts`, `seedYaml.ts`, `inspectPersona.ts`, `personaDeletion.ts` and `doorman.ts`, as above.
- Not read: whether a CLI path (`mirror identity set` with metadata) can write `inherits_from` today, and whether the Python-era
  Mirror used it to compose a persona over the ego (a memory of this Mirror says it did; the TypeScript Core's code does not show it).
  Not run: any of it.

## Acceptance

- Depends on decision 1. For "only declare": a persona's form shows what it inherits from and changes it; a refused value
  (unknown, itself, a cycle) says so in a sentence and changes nothing; deleting a persona that has heirs still refuses.
  For "compose": the above, and a persona that inherits receives the inherited text in its section, and no other persona's
  context changes by a byte.
- Seen in a dev build by the Navigator with a rehearsal home and the Core release that carries it, never the production home.

## Falsifier

The form shows a value that the Core does not keep, or a change of what a persona inherits from alters another persona, or
(for "compose") a persona's context changes when nothing inherited it.

## Annotation: Revisit a Persona's Default Model (the Navigator, 2026-12-24)

To be reviewed together with this CR: whether a persona should have a **default model** associated with it. Captured as a note, not
a request: nothing is asked of the Core or built for it yet.

What was read the same day, not run:

- A persona carries a `default_model` in its metadata, like `inherits_from`: written by the seed from the YAML (`seedYaml.ts`),
  answered by `readPersona` (`defaultModel`) and shown by `inspect`. The app's calls refuse it as they refuse `inheritsFrom`
  (`persona_admin.rs` pins the refusal of `defaultModel` in an edit), and `updatePersona` does not write it.
- The app's own note says the two are left out of what a persona is on the screen: "The default model and the inheritance the Core
  also answers are left out: nothing in Mirror acts on them" (`src/domain/personaEditing.ts`, CR217). Reading the Core's source for
  CR424's first finding, no turn's context or model choice read `inherits_from` either, which agrees.
- Not read: whether any turn, from the app or the terminal, uses a persona's `default_model` to choose the model. If none does, the
  question is the same as for inheritance: a field that declares and changes nothing a turn does.
- The model a turn runs on is chosen elsewhere (Settings and the Pi provider); a persona that asks for its own would have to meet
  that choice, and the level of thinking is a per-request choice, not a property of a model definition. Those are for the review.

Questions for the review: should a persona prefer a model, and who wins when the person has chosen one for the conversation; is it
a preference or a requirement; and does it belong with `inheritsFrom` in one request to the Core, or in its own.

## Not Done

- Everything: nothing is built. The Core's part is not requested yet: it is asked of the Journey `mirror-core` with the
  Navigator's word there, after the first decision, and the app's part waits for the Core release that carries it.

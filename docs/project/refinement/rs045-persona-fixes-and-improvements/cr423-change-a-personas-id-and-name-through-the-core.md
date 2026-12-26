[< RS045](index.md)

# CR423: Change a Persona's Id and Name Through the Core

**Status:** captured 2026-12-24; nothing built
**Difficulty (estimated):** large: a new call in the Core that moves every record naming a persona behind a backup, then the app re-keying what it keeps under the old id and a form that lets the id change; the Navigator corrects it
**Driver:** Navigator
**Delivery:** the Core's part is requested as C13 in [core-request-c12-c13.md](core-request-c12-c13.md) (2026-12-26, Turn 4), with heirs updated by the call and no merge as proposed here, to be confirmed by the Navigator; the Core built it as CR248 in `mirror-mind@0.45.0-next.3`, with heirs following, no merge (`persona_id_in_use` included) and the field named `newPersona`; the app's part is Turn 6
**Requested:** by the Navigator on 2026-12-24, working on the cleanup of the Mirror's personas.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, in the same commit as the build.

## Friction

A persona's **name** can be edited from its form; its **id** cannot, and the Core has no call to change it. The form shows the id
and does not let it change, since its conversation and memories are kept under it (the manual says so in `guide/personas.md`). So a persona whose id is wrong, or whose
name now says something else (the Navigator's cleanup renames `marketeira`, turns `filosofa-professora` into `filosofa`, and
merges `strategist` into `estrategista`, as the decisions for it were recorded in the Mirror's memory) can only be made again under
the new id and deleted under the old one. Deleting keeps "the history that names the persona", so its conversations and
memories stay under an id that no longer exists in the persona list, and the new persona starts with none.

## What Is Wanted

A call in the Core that changes a persona's id, and its name with it when asked, in one act:

- Every record that names the persona by id moves to the new id, or the call changes nothing.
- It runs behind a verified backup of the home, as `deleteConversation` and `deletePersona` do, and says where the backup is.
- It refuses a new id that is not a valid persona id, one that is taken, one that is the persona's own, and a persona the home
  does not keep, each with its own reason, and the app says each in a sentence.
- A change of name alone stays what it is today (an edit); this call is for the id.

In the app, the persona's form lets the id be changed, with a confirmation that names what moves and the backup, and refuses while
the persona is working. After the Core answers, the app moves what it keeps under the old id to the new one.

## What Carries a Persona's Id Today

- **In the Core** (read from `previewPersonaDeletion`, `personaDeletion.ts`): the persona's identity row and the `inherits_from`
  of the personas that inherit from it (CR205 keeps that read-only, so an heir makes deletion refuse); the persona's briefing
  and desk path (RS013); the Conversations held to it (`held_persona` in their metadata); the memories and the runtime sessions
  that name it; its descriptors, identity integrations and extension bindings; the Journeys' default persona and the global
  sticky default that name it. Which of these the Core moves, which it leaves and says so is the Core's to decide.
- **In the app** (read from this session's work, not listed by running anything): the subject key `persona--<id>` under which a
  persona's conversations are kept in the Desktop catalog, the turn journal, the outbox, Pi's sessions and the composer drafts;
  `persona-choices.v1.json` (who answers a conversation); `persona-carries.v1.json` (a thread carried to a Journey); the
  persona's image; the order and last-worked marks the Journeys' preferences keep under a persona's key; the desk record. The
  desk folder itself (`~/Mirror Personas/<id>`) is a plain folder the Core never touches; whether the app offers to rename it is a
  decision, not assumed here.

## Decisions This Asks Of The Navigator

- **The desk folder.** After an id change the folder keeps its old name unless the person asks. Does the app offer to rename it,
  or never?
- **Inheritance.** A persona whose `inherits_from` names the one being renamed: does the Core update that line, or refuse until
  the heir is edited? The CR proposes that the call updates it, since refusing makes the rename impossible for them.
- **Merging.** `strategist` into `estrategista` is a merge, not a rename: the new id is taken. This CR does not do merges; they
  stay a separate request if wanted.

## Read Before Capturing (2026-12-24), Not Run

- `src-tauri/src/persona_admin.rs`: `WRITABLE` is `name`, `prompt`, `description` and `routingKeywords`; the id is not there, and no
  call changes it. The Core's `lib/desktop.js` exports `createPersona`, `updatePersona`, `previewPersonaDeletion` and
  `deletePersona`, and no rename.
- `personaDeletion.ts` and its preview answer: what stays after a deletion (`kept`: conversations, memories, runtime sessions), what
  is deleted with the row (`deleted`) and what is cleared (`cleared`), which is the Core's map above.
- The persona form's wording on the id, in `guide/personas.md` ("the persona's id and does not let it change, since its conversation and memories are kept under it").
- Not read: how a held Conversation's persona is stored in the Core beyond its metadata, nor whether the memories' persona is a
  column or a field; both are for the Core's own request to settle. Not run: any of the above.

## Acceptance

- A persona's id, and its name when asked, changes in one act from its form, behind a backup, and the persona's conversations,
  memories, briefing and desk follow it: its place opens on the new id with the same history.
- A refused id (invalid, taken, the same, unknown persona) says so in a sentence and changes nothing; an interrupted call
  changes nothing.
- A persona that is working cannot be renamed.
- What the app kept under the old id answers on the new one: the conversation, who answers it, a carried thread, the image and
  the order.
- Journeys and their conversations are unchanged.
- Seen in a dev build by the Navigator with a rehearsal home and the Core release that carries it, never the production home.

## Falsifier

A conversation or a memory is left under the old id, or a persona exists under both ids, or a refused id changes something, or a
Journey's data moves.

## Not Done

- Everything: nothing is built. The Core's call is not requested yet: it is asked of the Journey `mirror-core` with the
  Navigator's word there, as C11 was, and the app's part waits for the Core release that carries it.

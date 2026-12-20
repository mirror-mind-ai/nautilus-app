# Exploratory Story: CV-015 Personas Beside Journeys, the Persona's Desk and Its Conversation

## Source

- Journey: `mirror-desktop`
- Story id: `cbef74b9`
- Mode: Explorer Mode
- Dates: 2026-12-19 and 2026-12-20

## Where It Started

RS040 (the chambers of a Journey) left one line for CV-015: *personas and identity are not chambers.
A persona crosses Journeys; it will open views of its own (Conversation, Prompt, Settings with a
history of where it was used).* CV-015 itself had been a candidate since 2026-11-07, with its list
already built (CR217 to CR223, CR234, CR367 the Personas tab) and the conversation still undesigned.
Its index still promised a Field and a Canvas per persona.

A first fact was checked in the production home before designing: the Core records **one persona
per conversation**, not per turn. Message metadata carries no persona; the only per-turn trace is
the hidden `◇ name` signature (CR211). Memories do carry a persona.

## How the Story Moved

**The persona is a Role, and its conversation crosses Journeys.** The Navigator wanted the
Strategist to know every project in motion. That asked the Core for three things at once: holding a
persona for a whole conversation, recording it per turn, and delivering a panorama of the active
Journeys. When no Journey fits a subject, the agent proposes creating one or asks the Navigator
where it belongs.

**When the talk becomes project work.** The Navigator preferred that the persona enter the Journey
carrying the thread, rather than doing project work outside it.

**A read-only house was refused.** A persona without tools (Pi's `--tools` allowlist was proposed)
was refused: "limiting what it can do is not the way". If the persona can act, its acts need a
place to leave traces. That produced **the desk**: a folder that is the persona's working folder.

**Arc against office.** A Journey is a project with an arc, stages and an end. The desk is the
standing office of a Role, with no arc. The criterion that separates them is *whose work it is*. With
bash available the walls are convention, not enforcement.

**The desk is born with the persona's setup** (Navigator), as a Journey's field is born with its
setup. The Journey setup writes `project/readme.md` and `history.md`, `process/agreements.md`,
`product/readme.md` and `decisions.md`. Translated for a Role without an arc, the first proposal was
a readme, agreements, a casebook as history, a dossier, `work/` and an optional canvas, without
`decisions.md` (decisions belong to the project where they apply).

**Journal, not history or casebook** (Navigator). Cases have an arc, so cases are a Journey's: the
Journey "Suporte Software Zen" keeps its cases and the Support persona attends them there. The
journal is the Role's own record, in its voice, dated, naming where each passage happened; it also
answers the usage history once imagined in Settings. A **Journal view** was welcomed. Canvas waits
until a real case asks for it. **The briefing applies to the persona too** (Navigator): the prompt is
who the Role is everywhere, the briefing is how its desk works, read only at the desk. With that the
readme was dropped. **The persona routed inside a Journey stays as it is today** (Navigator), so the
desk does not travel with the persona when the doorman calls it inside a Journey.

**The briefing lives in the Core** (Navigator), as a Journey's briefing does.

**The meeting metaphor** was raised by the Navigator (a conversation with a persona is a meeting;
one day a meeting with several personas) and then **set aside** because it complicates the design.
**The sidebar lists personas** (Navigator).

**Setup and location** (Navigator). Existing personas get their desk on first use, as a Journey not
yet started does (CR375's Start and set up with the idempotent setup message). Desks live in
`~/Mirror Personas/<persona>/` for this installation. Because a fixed path per machine user would
let a rehearsal home or a dev build write into production's desks, the Core records each desk's
path, as a Journey's `project_path` is recorded. **For new users, Journeys and personas may live
inside the Mirror home folder** (Navigator's hypothesis), which keeps homes apart by construction.

**Memory.** The Core already holds memories without a Journey (342 of 3,617 in production) and a
persona column (1,999 filled), so a persona conversation's memories are representable today. The
proposal goes further: each memory is tagged by the Journey it concerns, none otherwise, always with
persona and origin, which asks the extractor to choose a Journey from the panorama. Memory, journal
and dossier stay distinct: memory is the Mirror's and surfaces anywhere by relevance; the journal is
the Role's narrative at its desk; the dossier is the current picture of the Role's domain.

**Sessions** (Navigator's question: do persona sessions follow the Journey line?). Yes, the same two
bodies: a Pi transcript at the desk, a Mirror Conversation holding the persona with no Journey. The
first reading was that the app's control plane would have to generalise its subject from Journey to
Journey-or-persona, the largest change on the app's side. **The Navigator named this as the main
worry**: the sync between Pi, Nautilus and the Mirror was hard to stabilise, and the code must accept
the extension with as little change as possible.

**The code read.** A deep read of the conversation control plane (see
[technical-terrain.md](technical-terrain.md)) found that the stabilised machinery is already
subject-agnostic: `journeyId` is an opaque correlation key there, compared and used as a path
segment, never dereferenced against the Mirror. The lighter path: keep every schema, give a persona
conversation a reserved-prefix subject key in the same keyspace, branch only at the seams where the
key means a Journey. A missed branch fails closed in the Core.

**Correlation or disguise?** Judged legitimate correlation: nothing that trusts the word Journey (the
Mirror's rows, the Journey tree, the registry, the person's screen) ever sees one. The residue is a
naming debt (`journeyId`, `journey-threads/`), accepted and held by one subject module per side, the
only place that knows the prefix, with the prefix refused as a Journey slug by the Core.

**Slice order** (Navigator, 2026-12-20): begin with **the persona conversation end to end, for one
persona**, to prove the sync first. Then the handoff (Navigator): a complete, documented and planned
solution, to be turned into a roadmap in Builder Mode.

## Decisions by the Navigator, Dated

| Date | Decision |
|---|---|
| 2026-12-20 | The persona conversation crosses Journeys, with a panorama |
| 2026-12-20 | A read-only persona house is refused; limiting tools is not the way |
| 2026-12-20 | The desk is born with the persona's setup |
| 2026-12-20 | Journal, not history; cases belong to Journeys; canvas waits for a real case; a Journal view is welcome |
| 2026-12-20 | The persona has a briefing; it lives in the Core |
| 2026-12-20 | The persona routed inside a Journey is not touched now |
| 2026-12-20 | The sidebar lists personas; the meeting metaphor is set aside |
| 2026-12-20 | Existing personas get their desk on first use; desks live in `~/Mirror Personas/<persona>/` here |
| 2026-12-20 | Hypothesis: for new users, Journeys and personas inside the home folder |
| 2026-12-20 | The conversation sync must be extended with minimal change; it is the main risk |
| 2026-12-20 | Begin with the persona conversation end to end for one persona |

## What Stayed Proposed, Not Decided

- The Core records each desk's path (the Navigator moved to the home-folder hypothesis instead of
  confirming it; both are compatible: a home-relative default, a recorded path where it differs).
- Memories tagged by the Journey they concern.
- The reserved-prefix subject key and the subject module per side (judged legitimate in the last
  turn, with the Navigator's next word being the choice of slice order).
- `dossier.md` as part of the desk.

## Last Story Card

Does the Navigator authorize the four Core changes of the walking skeleton, so DS-001 can be written
with its first slice?

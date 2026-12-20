# Exploratory Story: CV-015 Personas Beside Journeys, the Persona's Desk and Its Conversation

## Source

- Journey: `mirror-desktop`
- Story id: `cbef74b9`
- Mode: Explorer Mode
- Dates: seeded 2026-12-19, explored 2026-12-20
- Conversation: `d0071258` ("CV-015 · Personas Beside Journeys"), attached verbatim in
  [full-conversation.md](full-conversation.md)

## Where It Started

RS040 (the chambers of a Journey) left one line for CV-015: *personas and identity are not
chambers.* The line came from the Navigator on 2026-12-19, inside the Conversation "Melhorias
Pontuais" (`9006ddc9`), in the middle of drawing the chambers: clicking a persona would open
**Conversation, Prompt and Settings**, Settings perhaps showing a history of where the persona was
used, by Journey and turn. That history shows a crossing, which is what proved a persona is not a
chamber: chambers speak of the value generated inside one Journey, and a persona crosses them. The
conceptual support came from the Nautilus framework, where the same agentic participant exercises
different **Roles**; a persona is a Role the Mirror's agent assumes. One consequence was said out
loud that day and recorded in RS040's index: the CV-015 outcome as captured falls, because it
promised a Field and a Canvas per persona, as if a persona were a Journey.

CV-015 itself had been a candidate since 2026-11-07, with its list already built (CR217 to CR223,
CR234, CR367 the Personas tab) and the conversation still undesigned.

The dedicated session opened on 2026-12-20 with one question: **is a persona a place one lives in,
or a lens one picks?** Today it is a lens: the doorman routes a persona per turn by subject, and the
person cannot choose it, keep it or find it again. The day-19 material gave the half answer that
framed everything after it: a persona is **a Role with a house of its own**, a place in the sidebar
and a conversation, but no territory.

A first fact was checked in the production database before designing (read only): the Core records
**one persona per conversation**, not per turn. The `conversations.persona` column is filled by 520
conversations naming 27 distinct personas, but message metadata carries no persona; the only
per-turn trace is the `◇ name` signature that CR211 hides inside comments, and memories carry their
persona of origin. The usage history the Navigator imagined therefore had two paths, reading
signatures (fragile) or asking the Core to record the persona per turn, and the second became a Core
change, beside holding the persona across a conversation.

## How the Story Moved

**The persona's conversation crosses Journeys.** The Navigator wanted the Strategist to know every
project in motion: inside a Journey the agent knows much about one thing, while the persona in its
own house knows a little of everything the person is carrying, the view from above that no Journey
has. That asked the Core for a third change, named the most important: delivering the **panorama**
of active Journeys with the stage of each. When no Journey fits a subject, the agent proposes
creating one or asks the Navigator where it belongs (his words). The first cut for the doing was
**panorama against territory**, not conversation against work: in the persona's house one sees
everything and touches nothing; in a Journey one touches one thing, with record. The DevOps example
carried it: talking about hardening a server fits the house; hardening it needs an address.

**When the talk becomes project work.** The Navigator preferred that the persona enter the Journey
carrying the thread, rather than "forwarding" the subject and leaving, which would break the
conversation the moment it turns concrete. The persona stays the same and changes place.

**A rule was tried and withdrawn.** Trace and field were first separated: the house already leaves a
trace without a field, because the conversation is recorded in the Core with its persona and the
memories come out marked with it. From there came the rule "the persona reads anywhere and writes
only in its own conversation", with Pi's `--tools` allowlist (no `bash`, `edit`, `write`) as the
mechanism, and two wrinkles already visible: the person's MCP tools (send an email, book an event)
write to the world without leaving a file anywhere, and a persona with a folder of its own, taken to
the end, is a Journey with a resident persona, the refused DS-003 returning. The Navigator struck
the rule down: without bash the persona is too weak to even check what it claims, and "limiting what
it can do is not the way". The rule was then called what it was, a fence dressed as a principle, and
the workspace thesis took the lead. The inverse of the refused design stayed as a note worth
keeping: **a Journey can have a persona of its own**, and some Journey briefings already declare
one.

**Arc against office.** What separates the workspace from a disguised Journey: a Journey is a
project with an arc, stages and an end; the desk (mesa) is the standing office of a Role, with no
arc. The criterion that separates their work is *whose work it is*: the project's work goes into its
Journey, the Role's work stays at the desk. With bash available the walls are convention, not
enforcement, judged the right price once limiting was refused. This gave back part of what CV-015
had promised in November, a Field for the persona, now with the reason it lacked.

**The desk is born with the persona's setup** (Navigator), as a Journey's field is born with its
setup. The Journey setup writes `project/readme.md` and `history.md`, `process/agreements.md`,
`product/readme.md` and `decisions.md`. Translated for a Role without an arc, the first proposal
(at a provisional `~/.mirror-personas/<persona>/`) was a readme, agreements, a casebook as history,
a dossier, `work/` and an optional canvas, without `decisions.md` (an office without an arc rarely
decides anything of its own; decisions belong to the project where they apply). The readme would
point to the prompt without copying it, because the persona's definition lives in the Core and a
second copy would diverge at the first edit. The turn left one tension open, whether the desk
travels with the persona when the doorman calls it inside a Journey.

**Journal, not history or casebook** (Navigator). Cases have an arc, so cases are a Journey's: the
Journey "Suporte Software Zen" keeps its cases and the Support persona attends them there, perhaps
as that Journey's own persona. The journal is the Role's own record, in its voice, dated, naming
where each passage happened; it also answers the usage history once imagined in Settings, told
rather than tabulated. A **Journal view** was welcomed; its on-screen name may collide with the
person's own journal (`mm-journal`), left as microcopy. Canvas waits until a real case asks for it.
**The briefing applies to the persona too** (Navigator): the prompt is who the Role is everywhere,
the briefing is how its desk works, read only at the desk; one layer does not contaminate the other.
With that the readme was dropped. **The persona routed inside a Journey stays as it is today**
(Navigator), which is what makes the briefing split clean: outside its desk the persona remains just
its prompt, and the desk does not travel.

**The briefing lives in the Core** (Navigator), as a Journey's briefing does: a new identity layer.
The alternative, a briefing file at the desk read and delivered by the app, was lighter but would
take the briefing out of the Mirror; symmetry with the Journey won.

**The meeting metaphor** was raised by the Navigator: a conversation with a persona is a meeting,
and one day a meeting with several personas. Holding desk and meeting together for a turn (the desk
is a place, the meeting is an event that happens somewhere) revealed something that already exists:
a Journey conversation is an unconvened meeting, the doorman seating whoever the subject calls, and
the imagined meeting is the convoked version of the same gesture. The metaphor was then **set
aside** by the Navigator because it complicates the design, and removed from the story without
leaving a trace in the drawing. **The sidebar lists personas** (Navigator).

**Setup and location** (Navigator). The existing personas (28 identity rows) have no desk; creating
28 folders at once would be noise, so each persona gets its desk on first use, as a Journey not yet
started does (CR375's Start and set up, with the idempotent setup message). Desks live in
`~/Mirror Personas/<persona>/` on this installation, a visible folder beside `~/Mirror Homes`, while
Journeys live hidden in `~/.mirror-journeys`. Because a fixed path per machine user would let a
rehearsal home or a dev build set up production's desks (the leak this machine has watched for since
2026-11-06), the proposal is that the Core records each desk's path, as a Journey's `project_path`
is recorded, with that location as the default. **For new users, Journeys and personas may live
inside the Mirror home folder** (Navigator's hypothesis), which keeps homes apart by construction;
one side effect was left unverified, whether a home backup would then zip every Journey's heavy
files, first-run work rather than this CV's.

**Memory.** The Core already holds memories without a Journey (342 of 3,617 in production) and a
persona column (1,999 filled), so a persona conversation's memories are representable today. The
proposal goes further: each memory is tagged by **what it concerns**, not where it was born: the
Journey it is about when there is one, none otherwise, always with persona and origin. The persona
conversation goes out across the Journeys to see the whole; the memory brings what it saw back to
each territory. This asks the extractor to choose each memory's Journey from the panorama; today's
behavior stays as the fallback. The three records do not overlap: memory is the Mirror's and
surfaces anywhere by relevance; the journal is the Role telling what it lived, read at its desk; the
dossier is the current picture of the Role's domain.

**Sessions** (Navigator's question: do persona sessions follow the Journey line, Pi and Mirror
simultaneously?). Yes, the same line and the same two bodies: a Pi transcript that is the
transcript authority, run with the desk as working folder, and a Mirror Conversation that holds the
persona and has no Journey; each subject with its own catalog, the continuous conversation and
specific ones beside it as CV-008.DS-004 drew for Journeys, its own concurrency slot and an
authority envelope naming the persona. Carrying the thread into a Journey **does not move the Pi
session**: it opens a new conversation in the Journey, seeded with the thread and pointing back to
the persona conversation, and the journal records the passage. The first reading was that the app's
control plane would have to generalise its subject from Journey to Journey-or-persona, the largest
change on the app's side. **The Navigator named this as the main worry**: the sync between Pi,
Nautilus and the Mirror was hard to stabilise, and the code must accept the extension with as little
change as possible.

**The code read.** A deep read of the conversation control plane (see
[technical-terrain.md](technical-terrain.md)) found that the stabilised machinery is already
subject-agnostic: `journeyId` is an opaque correlation key there, compared and used as a path
segment, never dereferenced against the Mirror. The lighter path: keep every schema, give a persona
conversation a reserved-prefix subject key in the same keyspace, branch only at the seams where the
key means a Journey. A missed branch fails closed in the Core.

**Correlation or disguise?** Judged legitimate correlation. The criterion is who trusts the word
Journey: DS-003 was refused because it created a hidden Journey in places that believe that word
(the Mirror's rows, the Journey tree, the registry, the person's screen), and the prefixed key
appears in none of them; it lives only in the app's correlation files, as `nautilus-thread-<id>`
already does. The residue is a naming debt (`journeyId`, `journey-threads/`), accepted because
renaming would touch exactly the schemas that were hard to stabilise, and held by one subject module
per side, the only code that knows the prefix, with the prefix refused as a Journey slug by the
Core. Checking every host call that carries `journeyId` surfaced three more (rename, delete,
inspect conversation), which entered the Core list.

**The Core list grew with the design**: two changes at the seed (hold the persona, record it per
turn), three with the panorama, five with the briefing layer and the desk path, six with memory
extraction, eight once the code read consolidated the conversation calls.

**Slice order** (Navigator, 2026-12-20). The card offered two openings: the Core contracts first,
behind a flag, keeping the app untouched until they exist, or the conversation end to end, showing
earliest whether the sync bears the new subject. The Navigator chose **the persona conversation end
to end, for one persona**, to prove the sync first. Then the handoff (Navigator): a complete,
documented and planned solution, to be turned into a roadmap in Builder Mode and followed.

## Decisions by the Navigator, Dated

| Date | Decision |
|---|---|
| 2026-12-19 | A persona is not a chamber: it is a Role crossing Journeys, with Conversation, Prompt and Settings (in "Melhorias Pontuais", recorded in RS040's index) |
| 2026-12-20 | The persona conversation crosses Journeys, with a panorama |
| 2026-12-20 | When no Journey fits, the agent proposes creating one or asks where it belongs |
| 2026-12-20 | A read-only persona house is refused; limiting tools is not the way; the workspace thesis leads |
| 2026-12-20 | The desk is born with the persona's setup |
| 2026-12-20 | Journal, not history; cases belong to Journeys; canvas waits for a real case; a Journal view is welcome |
| 2026-12-20 | The persona has a briefing; it lives in the Core |
| 2026-12-20 | The persona routed inside a Journey is not touched now |
| 2026-12-20 | The sidebar lists personas; the meeting metaphor is set aside |
| 2026-12-20 | Existing personas get their desk on first use; desks live in `~/Mirror Personas/<persona>/` here |
| 2026-12-20 | Hypothesis: for new users, Journeys and personas inside the home folder |
| 2026-12-20 | The conversation sync must be extended with minimal change; it is the main risk |
| 2026-12-20 | Begin with the persona conversation end to end for one persona |
| 2026-12-20 | Hand off the complete solution, documented and planned; build the roadmap in Builder Mode and follow it |

## What Stayed Proposed, Not Decided

- The Core records each desk's path (the Navigator moved to the home-folder hypothesis instead of
  confirming it; both are compatible: a home-relative default, a recorded path where it differs).
- Memories tagged by the Journey they concern, with the extractor choosing from the panorama.
- The reserved-prefix subject key and the subject module per side (judged legitimate in the
  correlation-or-disguise turn; the Navigator's next word chose slice order rather than confirming
  the key).
- The walking skeleton's exact shape and pass criteria, proposed in the turn after the slice order
  was chosen.
- `dossier.md` as part of the desk.
- The house persona: a Journey declaring a persona of its own; noted, not designed.

## Last Story Card

Does the Navigator authorize the four Core changes of the walking skeleton, so DS-001 can be written
with its first slice?

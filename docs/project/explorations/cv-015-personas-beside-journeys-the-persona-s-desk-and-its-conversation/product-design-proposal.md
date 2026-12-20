# Product Design Proposal: CV-015 Personas Beside Journeys

This document says what the person sees and does. How it is built is in
[technical-terrain.md](technical-terrain.md) and [delivery-plan-proposal.md](delivery-plan-proposal.md).

## Product Intent

Some conversations begin with a relationship rather than a project: talking with the Strategist,
the Treasurer, the Writer. Today a persona is only a lens the Mirror picks per turn inside a Journey,
and the person cannot choose it, keep it or find it again. CV-015 makes a persona a place the person
goes to, beside the Journeys, where the Role is held, knows the whole territory, and keeps its own
work and record. Inside a Journey the agent knows much about one thing; the persona at its desk
knows a little of everything in motion, and from that comes the question no single Journey can ask,
the one that weighs the fronts against each other.

## What a Persona Is, to the Person

A persona is a Role the Mirror exercises for the person. It is not a project: it has no stages and
no end. It crosses the Journeys. A Journey is where a project lives; a persona's desk is where a Role
works. The person does not need to know the word Role; they see a persona they can talk to, whose
desk they can open, and whose journal tells where it has been with them.

## The Persona's Place

The Personas tab of the sidebar lists the personas (already built, CR367). Clicking one opens its
place, which has four views:

| View | What it shows |
|---|---|
| **Conversation** | One continuous conversation with that persona, held to it for every turn |
| **Journal** | The Role's own record, in its voice, dated, each passage naming the Journey or the desk where it happened and where its trace went; it replaces a usage-history table in Settings |
| **Prompt** | Who the persona is: its prompt, as the persona screen of CR217 shows and edits it today |
| **Settings** | Name, image, routing keywords, the desk's folder; and the persona's briefing |

Specific conversations beside the continuous one, as a Journey has (CV-008.DS-004), come in a later
story. The sidebar lists personas, not conversations or meetings.

## Talking With a Persona

- Every answer in a persona conversation comes from that persona; the doorman does not move to
  another one. The signature on each answer always names it.
- The persona knows the Journeys in motion (the panorama: each active Journey and its stage), so the
  Strategist can weigh Maestro against the Espelho without being told what they are.
- When a subject belongs to no Journey, the agent proposes creating one or asks where it belongs.
- When the talk becomes project work, the agent says which Journey it belongs to and offers to carry
  the thread there. Carrying the thread opens a new conversation in that Journey, seeded with what
  was said and pointing back to the persona conversation it came from. The persona's journal records
  the passage. The persona conversation is not moved; each place keeps its own transcript.
- The persona's own work (a Role's analysis, a standing report, a list it maintains) stays at its
  desk.
- When the doorman calls a persona inside a Journey conversation, nothing changes from today: that
  persona answers with its prompt only, without its desk or briefing.

## The Desk

The desk is a folder, the persona's working folder. The agent of a persona conversation works there
the way it works in a Journey's field, with the same tools.

| What | What it holds |
|---|---|
| Briefing (in the Mirror, not a file) | How this desk works: the field, its trails, the app's working agreement for desks. Read only when the persona is at its desk |
| `agreements.md` | How the person and this Role work together, each with date and reason; the relationship's learning beside the prompt's definition |
| `journal.md` | The Role's record of passages, shown by the Journal view |
| `dossier.md` | What the Role knows of the person's territory in its domain, kept current rather than dated (the Treasurer's accounts and burn, the DevOps's servers) |
| `work/` | What the Role produces |

There is no `decisions.md` (decisions belong to the project where they apply, and the journal points
to them), no cases (cases have an arc and belong to a Journey, as "Suporte Software Zen" keeps its
own, perhaps attended by that Journey's own persona), and no canvas until a real case asks for one.

**Setup.** A persona's desk is born with its setup, as a Journey's field is. The personas that
already exist have none: the first time one is opened it offers Start and set up, as a Journey not
yet started does (CR375), with one idempotent setup message that can run again. Where the desks
live: `~/Mirror Personas/<persona>/` on this installation; for new users, possibly inside the Mirror
home folder, beside the Journeys.

## Memory, as the Person Meets It

What the Mirror learns in a persona conversation is filed by what it concerns. A memory about
Maestro, born from a talk with the Strategist, appears in Maestro's Memory view, saying it came from
the Strategist and from which conversation. A memory about the person or about the Role itself
belongs to no Journey and surfaces wherever it is relevant.

## Out of Scope, by the Navigator's Word

- The persona routed by the doorman inside a Journey conversation.
- The meeting metaphor and conversations with several personas.
- A persona canvas, until a real case asks for it.

## Still Open for the Product

- What the Journal view is called on screen, since the person's own journal (`mm-journal`) also
  exists in the Mirror.
- Where an act through the person's MCP tools belongs (sending an email, booking a calendar block):
  it writes to the world without leaving a file at the desk or in a Journey, so the desk criterion
  does not place it.
- Whether the persona is held in the Journey conversation that receives a carried thread, which
  touches the routed-persona area kept out of scope.
- Which personas can be talked to and how a persona is hidden from the sidebar without being
  deleted; whether the sidebar's Tree for personas is needed at all (open in the CV-015 index).
- Whether a personal persona (health, family, finances) should read the full panorama, including
  Journeys of other areas of life.

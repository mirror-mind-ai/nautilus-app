# Exploration Handoff: CV-015 Personas Beside Journeys, the Persona's Desk and Its Conversation

**Explored:** 2026-12-19 and 2026-12-20, in Explorer Mode, with the Navigator.
**For:** Builder, to turn into the CV-015 roadmap plan (delivery stories, user and technical stories).
**Roadmap entry it answers:** [CV-015 Personas Beside Journeys](../../roadmap/cv-015-personas-beside-journeys/index.md), whose "Open Before Planning" list this exploration mostly closes.
**Promoted:** 2026-12-20, on the Navigator's confirmation. Builder turned it into the CV-015 plan the
same day: five Delivery Stories, with [DS-001](../../roadmap/cv-015-personas-beside-journeys/ds-001-one-persona-end-to-end/index.md)
written in full.

## Editorial Synthesis

A persona is a **Role** that the Mirror's agent exercises across Journeys. It is not a chamber of a
Journey (RS040) and it is not a Journey, hidden or otherwise (the set-aside CV-008.DS-003).

A persona has a place of its own, opened from the Personas tab, with four views: **Conversation,
Journal, Prompt and Settings**. Its conversation is held to it and sees a **panorama** of the
Journeys in motion, because a Role such as the Strategist is useful only if it knows everything the
person is carrying. When a subject belongs to no Journey, the agent proposes creating one or asks
where it belongs.

A persona has a **desk**: a folder that is the standing office of the Role, born with the persona's
setup the way a Journey's field is born with its setup, on first use for the personas that already
exist. The desk holds `agreements.md`, `journal.md`, `dossier.md` and `work/`, and the persona has a
**briefing in the Core** beside its prompt: the prompt says who the Role is everywhere, the briefing
says how its desk works and is read only at the desk. A Journey is a project with an arc; the desk
has none. The criterion is whose work it is: the project's work goes into its Journey, with the
persona carrying the thread; the Role's own work stays at the desk.

Memories extracted from a persona conversation are tagged by **what they concern**: the Journey they
are about when there is one, none otherwise, always with the persona and the conversation of origin,
so what the persona sees across the panorama returns to each territory.

Persona sessions follow **the Journey line**: a Pi transcript run with the desk as working folder,
plus a Mirror Conversation that holds the persona and has no Journey. A deep read of the app's code
showed that the machinery which was hard to stabilise (thread, generation, run authority, turn
journal, outbox, three-body reconciliation) treats `journeyId` as an **opaque correlation key**. A
persona conversation enters it with a **reserved-prefix subject key**, unchanged schemas, and
branches only at a handful of semantic seams; a missed branch is refused by the Core rather than
landing on a real Journey.

Eight Core changes were consolidated. The Navigator chose to **begin with the persona conversation
end to end for one persona**, because the stability of the conversation sync is the main fear and
should be proven first; four of the eight Core changes serve that first slice.

## Durable Story

- Story id: `cbef74b9`
- Journey: `mirror-desktop`
- Status: `active`

## Transfer Documents

Read them in this order.

| Document | What it carries |
|---|---|
| [exploratory-story.md](exploratory-story.md) | How the design was reached: the question, the turns, the corrections and every Navigator decision with its date |
| [product-design-proposal.md](product-design-proposal.md) | What the person sees and does, without implementation |
| [technical-terrain.md](technical-terrain.md) | The code read of the conversation control plane: what is subject-agnostic, the seams, file references, the subject key |
| [delivery-plan-proposal.md](delivery-plan-proposal.md) | The proposed delivery stories, the Core changes per story, the walking skeleton and its pass criteria, the two-repository choreography |
| [handoff-info.md](handoff-info.md) | Risks, open questions, boundaries, what Builder must preserve and must not assume |
| [full-conversation.md](full-conversation.md) | The sixteen turns of the exploration conversation, verbatim, in Portuguese |

## Source Evidence

The exploration conversation is attached verbatim in
[full-conversation.md](full-conversation.md): Mirror Conversation `d0071258` ("CV-015 · Personas
Beside Journeys"), sixteen turns on 2026-12-20, extracted from a read-only copy of the production
memory database, with one personal financial figure obfuscated. The earlier persona discussion of
2026-12-19 is in the Conversation "Melhorias Pontuais" (`9006ddc9`), summarised in the attached
conversation's second turn, and the seed line is in
[rs040-chambers/index.md](../../refinement/rs040-chambers/index.md) ("Personas and identity are not
chambers").

## Attractors and Experiments

None belongs to this story. The attractor and experiment still recorded on the story record ("The
views always in reach", "Drawing B with Maps") came from RS040 and CR395, which closed on
2026-12-20 with a single row of views; they do not apply here.

## Builder Reading Order

Read this index, then the documents in the order of the table. Treat the set as a designed and
reasoned proposal, not as a delivery plan already accepted: Builder writes the CV-015 plan in the
repository's roadmap structure and validates it with the Navigator before any code. Every Core
change needs its own authorization (see the boundary in [handoff-info.md](handoff-info.md)).

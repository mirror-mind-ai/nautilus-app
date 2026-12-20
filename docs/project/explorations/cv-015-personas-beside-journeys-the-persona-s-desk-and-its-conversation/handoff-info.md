# Handoff Info: CV-015 Personas Beside Journeys

## Handoff Summary

A persona becomes a place beside the Journeys: a held conversation that sees the panorama, a desk
set up on first use with a briefing in the Core, a journal of its own, and memories that return to
the Journeys they concern. The conversation reuses the stabilised machinery through a
reserved-prefix subject key, and the first story proves it end to end for one persona.

## Handoff Completeness Checklist

- [x] continuous exploratory thickening ([exploratory-story.md](exploratory-story.md))
- [x] source evidence: the conversation attached verbatim in
  [full-conversation.md](full-conversation.md), the prior Conversations named in [index.md](index.md)
- [x] surfaces and story state
- [x] phases or evolution narrative
- [x] product decisions, dated
- [x] user conversation flows ([product-design-proposal.md](product-design-proposal.md))
- [x] technical terrain with code references ([technical-terrain.md](technical-terrain.md))
- [x] delivery proposal with pass criteria ([delivery-plan-proposal.md](delivery-plan-proposal.md))
- [x] risks, boundaries, open questions
- [ ] examples or simulations: no mockup of the persona's place was drawn; DS-004 needs one before
  build
- [ ] execution evidence: the code read was not backed by a run

## What Builder Should Preserve

- **A persona is a Role, not a Journey.** Nothing that trusts the word Journey (the Mirror's rows,
  the Journey tree, the registry, the screen) may ever see a persona as one. This is the line that
  set aside CV-008.DS-003.
- **The sync machinery is not rewritten.** Thread, generation, run authority, turn journal and outbox
  keep their schemas. Persona support is added at the seams through one subject module per side.
- **The fail-closed property.** A missed seam must be refused by the Core, never land on a Journey.
  DS-001 proves it with a test.
- **Journey conversations do not move.** It is the pass condition of every story.
- **The order chosen by the Navigator**: the conversation end to end first.
- **The desk's criterion**: whose work it is. The Role's work at the desk, the project's in the
  Journey. Cases belong to Journeys. No `decisions.md` at the desk.
- **Prompt and briefing are distinct**: the prompt everywhere, the briefing only at the desk.

## Risks

- **Frontend orchestration.** `App.tsx` (10,345 lines, 428 `journeyId` references) wires selection,
  surface, send and settlement. A persona key reaching a consumer that looks it up in the Journey
  registry can break a view or, worse, write Journey preferences under a persona key. Mitigation:
  the subject module, an audit of registry lookups, small slices.
- **Regression of the three-body sync.** The fear the Navigator named. Mitigation: no schema change,
  existing suites as the gate, an explicit Journey-turn regression check in each story.
- **Two repositories in step.** The dev pin must be replaced by an official Core release before
  `main`; a forgotten dev pin would ship an unreleased Core.
- **Production home safety.** Suites run real commands; the machine policy (clean environment,
  throwaway `HOME`) applies to every run, and the dev app never binds production.
- **Privacy of the panorama.** A persona reading every active Journey brings health, family and
  finance Journeys into, for example, a career persona's context.
- **Memory misattribution.** Extraction choosing a Journey per memory can file a memory under the
  wrong Journey; the fallback (no Journey, persona set) must stay available.
- **Context cost.** A panorama on every turn enlarges the context; the doorman's full/delta rhythm
  should carry it.
- **Naming debt.** `journeyId` holding a persona key confuses a future reader unless the subject
  module and its documentation make the rule explicit.

## Open Questions

- The exact reserved prefix.
- Whether the persona is held in the Journey conversation that receives a carried thread.
- Whether personal personas read the full panorama or a filtered one.
- What the Journal view is called, beside the person's own journal (`mm-journal`).
- Which personas can be talked to, and how one is hidden from the sidebar without deletion.
- Whether learning and title generation handle a Conversation without Journey as expected (verify
  in DS-001).
- Whether DS-001 is one story with Core technical stories, or a Core story and an app story.
- Whether the Navigator confirms that the Core records each desk's path (proposed; the home-folder
  hypothesis came after it).
- Where an act through the person's MCP tools belongs: it writes to the world (an email, a calendar
  event) without leaving a file at the desk, so neither the desk criterion nor the withdrawn
  read-only rule places it.
- If Journeys and personas move inside the Mirror home (the new-user hypothesis), whether the home
  backup would zip every Journey's heavy files; first-run work, not this CV, but it constrains the
  hypothesis.
- The house persona: a Journey declaring a persona of its own, which some Journey briefings already
  do; noted in the exploration, not designed.

## Boundaries

- No Core change without the Navigator's authorization for that change. Mirror Desktop authorization
  never implies authority over the Core.
- No hidden Journeys, no persona definitions moved out of the Core, no Mirror history brought back
  (CR206), as the CV-015 boundary already says.
- The routed persona inside a Journey, multi-persona conversations and a persona canvas stay out.
- No push, release or publication without the Navigator's word.

## Non-Assumptions

- Do not assume the code read is complete: it covered the control plane and the turn path; other
  consumers of `journeyId` in the frontend were counted, not read one by one.
- Do not assume the Core's extraction already tags a journeyless conversation's memories well.
- Do not assume `~/Mirror Personas` is the default for every installation; it is this installation's
  location.
- Do not assume the five candidate stories in the CV-015 index survive; the proposal replaces them.

## Promotion Boundary

Builder starts only after the Navigator confirms the promotion (`mirror explore story promote
mirror-desktop`).

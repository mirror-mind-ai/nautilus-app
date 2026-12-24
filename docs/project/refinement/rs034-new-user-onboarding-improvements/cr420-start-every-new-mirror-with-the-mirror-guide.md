[< RS034](index.md)

# CR420: Start Every New Mirror With the Mirror Guide

**Status:** captured 2026-12-24; nothing built
**Difficulty (estimated):** large: a persona template (a Core change or an app step), its desk, its first message and the manual; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-24, after creating the Mirror Guide by hand in their own Mirror: "criarmos a persona Mirror Guide como padrao em uma nova instalacao do mirror".
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, and the first-run page if one names what a new Mirror holds.

## Friction

A person who creates a Mirror finds a Journey (CR404) and twelve generic personas, and nobody to ask about the Mirror itself: what its layers are, what a Journey or a persona is for, how to change either. The Navigator's own Mirror needed such a persona (the Mirror Guide, id `mirror-guide`, created by hand on 2026-12-24 to help reorganize their personas) and sees it as the forerunner of one every Mirror has from installation, so that any person can talk with their own Mirror.

## Read Before Capturing (2026-12-24), Not Run

- The Core's `createHome` seeds identity, personas and Journeys from `templates/identity/`; its `personas/` holds twelve generic personas (coach, designer, doctor, engineer, financial, prompt-engineer, researcher, strategist, teacher, therapist, thinker, writer), each a YAML with id, name, description and prompt. No guide.
- The app passes `homePath` and `userName` to `desktop.createHome` and nothing about what to seed (see CR404).
- A persona's desk is created by the app (`Start and set up`, `persona_desk.rs`): a folder outside the Mirror home with a briefing the agent writes. A persona that the Core seeds has no desk until that step runs.
- The Mirror Guide as written for the Navigator (name, description, routing keywords and prompt) is kept outside this repository, in the Navigator's working files, because it was made for their Mirror. It is the starting text, not yet a general one.

## What Is Wanted

- A new Mirror holds the Mirror Guide from its first start, with its desk ready or one step from ready, and the first Conversation of a new person can be with it.
- The text is written for a person who does not know their Mirror yet: it explains before it arranges, and it does not carry the Navigator's own cases.
- It never writes, changes or deletes anything in the Mirror without the person's word naming the target, with a backup first. That rule is part of its prompt, as in the original.

Not decided: whether the Guide is the first thing a new person sees, or one persona among the others they find when they look.

## Verify Before Building

- **Where it is seeded.** Either as a template in the Core (`templates/identity/personas/`), which is a Core change with its own authorization and release and reaches every Mirror the Core creates, or as an app step after `createHome` (the app creating the persona and its desk through what it already uses to create one). The Core is the natural owner of "what a new Mirror holds"; the app is the quicker path.
- **The desk.** Whether the app sets it up on first start, or offers **Start and set up** as it does for any persona. A desk is a folder on the person's disk, so it should not appear without them knowing.
- **The criterion for where a project lives** (RS045, CR418) and a way to run a project at the desk (CR419) are what make the Guide useful for arranging; this CR can ship before them, as an explainer, and says so.
- **Existing Mirrors.** This changes only homes created from now on. Whether an existing Mirror can be offered the Guide, and by whom, is a separate question.
- **The Guide's own routing.** Its keywords and description are a first proposal, not measured against the Core's router. A new person's Mirror has few Journeys, so the router has less to confuse it with; this needs a check, not an assumption.
- **Language.** The text is in Portuguese for the Navigator. A new Mirror takes the person's language (CV-017.DS-003); the Guide needs a text for each language the app supports, or one that follows the person's.

## Acceptance

To be written once the Navigator chooses where it is seeded. Tests first. At least: a home created from now on holds the persona with its description and routing keywords; a home that exists is unchanged; the Guide's prompt states that nothing is written to the Mirror without the person's word.

## Falsifier

A new Mirror opens without the Guide, or an existing Mirror gains a persona nobody asked for, or the Guide's text carries the Navigator's own personas or cases.

## Not Done

- Everything: nothing is built.

[< RS045](index.md)

# CR418: Tell the Desk From a Journey by Whose Subject It Is

**Status:** captured 2026-12-24; words approved 2026-12-26; implemented 2026-12-26 on branch `rs045-turn-2-desk-setup` as `1c6521a9`, awaiting the Navigator's validation
**Difficulty (estimated):** small to medium: fixed text in two languages, its test, the manual and its Portuguese pair; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-24, while preparing a persona to reorganize the personas of their Mirror.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`.

## Friction

The desk's working agreement tells the agent where work belongs with one rule: "A project's work belongs to its Journey; the
Role's work stays at this desk", and it opens by saying "A desk has no arc, no stages and no end". A project about the persona's
own craft, such as a reorganization of the personas run by the persona that looks after the Mirror, is a project with an arc,
so the agent reads the rule as sending it to a Journey. The manual says the same in "How do I take a conversation to a
Journey?" ("When a talk with a persona becomes a project's work"). Neither the agent nor the person has a criterion that keeps a
craft project at the desk.

## The Criterion (the Navigator, 2026-12-24)

What decides is whose subject it is and where the result stays.

- Work whose subject is the persona's own craft, and whose product is the persona's own documents (an inventory, a plan, a
  record of decisions), stays at the desk.
- Work whose subject is a territory of the person's life that more than one role enters goes to a Journey, where a stage and a
  state that other roles read matter.

What a desk project changes outside the desk (the Mirror's identity, a Journey's files) is still done only with the person's
word naming the target; the desk keeps the proposal and the record.

## Read Before Capturing (2026-12-24), Not Run

- `src/domain/personaDeskAgreement.ts`: the two sections the app owns in a persona's briefing, English and Brazilian
  Portuguese by hand, "in the words the Navigator approved with DS-002's plan on 2026-12-21 (its appendix), held by the TS-4
  test" (`src/tests/cv015Ds002Ts4DeskBriefing.test.ts`). The paragraphs **This desk** and **Whose work it is** carry the rule.
- `withDeskSections` replaces the Working Agreement section whole and keeps every other line, so **Set up desk again** brings
  an existing desk to the new text. Read, not run against a real desk.
- `docs/manual/guide/personas.md`, "How do I take a conversation to a Journey?", and its Portuguese pair.
- `src/domain/personaDeskOpeningMessage.ts` was searched for the rule and does not state it.

## What Is Wanted

- **This desk** no longer says the desk has no arc without qualification: the desk itself has none, and it can hold the
  Role's own projects.
- **Whose work it is** states the criterion in both languages, with the reorganization of personas as its example of desk
  work, the closing sentence on writes outside the desk, and the existing guidance kept: when work turns into a territory
  several roles enter, say which Journey it belongs to and suggest **Carry to a Journey…**.
- The manual answers "Where does a project go: the desk or a Journey?" with the same criterion, in English first and then its
  Portuguese pair, and the bundle the agent reads carries it.

## Correcting the Agreement at Setup (the Navigator, 2026-12-24)

The correction has to reach every desk, not only the ones made after it:

- **A new desk.** **Start and set up** writes the corrected Working Agreement from the start, through the same fixed text (`fixedDeskSections`), so a desk created after this CR never holds the old rule.
- **A desk that exists.** **Set up desk again** replaces the Working Agreement section with the corrected text and changes nothing else (`withDeskSections`). Nothing runs on its own: the person chooses it, and the CR's note in the manual says that desks made before need it.
- **What the person or the agent wrote stays.** `agreements.md` is the person's and the Role's own record, so the app never rewrites it. The first desk this matters for is the Mirror Guide's (alpha.45, 2026-12-24): its `agreements.md` already carries, by hand, a line that overrides the old rule. After **Set up desk again** that line is redundant, and the Role may keep or remove it, since it is the Role's.
- The setup message does not state the rule today (read, not run); it needs no change unless the check below finds otherwise.

## Decisions (the Navigator, 2026-12-26)

- **D1. The words.** Approved as proposed in [turn-2-proposed-words.md](turn-2-proposed-words.md), in English and Portuguese.

## Verify Before Building

- The new words are the Navigator's to approve, as DS-002's were: the CR shows them in both languages before the test is
  changed.
- Whether any other text (the setup message, the manual's Q11 answer, the persona form's help) repeats the old rule.

## Acceptance

- The TS-4 test holds the new text, in English and Portuguese, and fails on the old one.
- **Set up desk again** on a rehearsal desk replaces the Working Agreement and leaves every other section and file as it was.
- **Start and set up** on a new rehearsal desk writes the corrected text, and the TS-4 test holds that both paths, the first setup and the setup again, produce the same Working Agreement.
- An `agreements.md` with an entry written by hand is left exactly as it was by both paths.
- Asked at a desk to plan a reorganization of the personas, the agent keeps it in `work/`; asked to plan a product's launch
  that a writer and a strategist also work on, it suggests a Journey. Seen in a dev build by the Navigator.

## Falsifier

The agent still sends a craft project to a Journey after **Set up desk again**, or the desk keeps work that several roles
enter.

## Not Done

- Everything: nothing is built.

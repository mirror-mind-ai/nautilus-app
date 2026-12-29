[< RS034](index.md)

# CR420: Start Every New Mirror With the Mirror Guide

**Status:** done 2026-12-29, validated by the Navigator on the same day; merged into `main` as `7062a5f9` (`git merge --no-ff rs034-turn-4`). Not released.
**Difficulty (estimated):** large: a persona template and its text in the Core, its place in My Mirror, the manual; the Navigator corrects it
**Driver:** Navigator
**Delivery:** the Core's part as C14, together with CR404 (drafted 2026-12-28, not sent); the app's part in RS034 Turn 4
**Requested:** by the Navigator on 2026-12-24, after creating the Mirror Guide by hand in their own Mirror: "criarmos a persona Mirror Guide como padrao em uma nova instalacao do mirror". Decided on 2026-12-28 with CR404: the Guide is the voice of the first Journey and of every later request for help with the Mirror.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, and the page CR404 names, in the commit that builds the app's part.

## Friction

A person who creates a Mirror finds a Journey (CR404) and twelve generic personas, and nobody to ask about the Mirror itself: what its layers are, what a Journey or a persona is for, how to change either. The Navigator's own Mirror needed such a persona (the Mirror Guide, id `mirror-guide`, created by hand on 2026-12-24 to help reorganize their personas) and sees it as the forerunner of one every Mirror has from installation.

## Read (2026-12-24 and 2026-12-28), Not Run

- The Core's `createHome` seeds identity, personas and Journeys from `templates/identity/`; its `personas/` holds twelve generic personas (coach, designer, doctor, engineer, financial, prompt-engineer, researcher, strategist, teacher, therapist, thinker, writer), each a YAML with id, name, description, default model, `inherits_from` and prompt. No guide.
- A Journey can name its persona (`default_persona`), read by the router as its second choice (see CR404).
- A persona's desk is created by the app (`persona_desk.rs`): a folder outside the Mirror home. A persona the Core seeds has no desk until that step runs.
- The Navigator's Mirror Guide lives in their own Mirror (`persona/mirror-guide`). It names personas a new Mirror does not hold (Software Engineer, Analista SQL) and a section on calling the Core's library from a script, which is the Navigator's own practice. Its rules on writing (the person's word naming the exact target, one at a time, a backup first, reading with the CLI and never the live database) are the part meant to stay.

## Decided (the Navigator, 2026-12-28)

- **The Core seeds it**, as a template beside the other personas: id `mirror-guide`, name "Mirror Guide" in every language, since it is a name.
- **It answers in My Mirror.** It is the Journey's `default_persona` and the persona the app fixes in that Journey's Conversation (CR404). It is the first thing a new person meets, through **How do I Start**, and it stays reachable in any Journey with `@mirror-guide`.
- **Its text is in English, with a language rule:** it speaks the person's language, and in its first answer it confirms that language once and says where to change it (Settings, the language for new Journeys).
- **No desk at the first start.** A desk is a folder on the person's disk and does not appear without them knowing; the Guide offers **Start and set up** for its desk as any persona does, when the person wants it.

## What Is Wanted

- A new Mirror holds the Mirror Guide from its first start, and the first Conversation of a new person is with it, in My Mirror.
- The text is written for a person who does not know their Mirror yet: it explains before it arranges, it guides the first steps (what a Journey is, what a persona is, what the app's tabs and Settings do, how to create the first Journey of their own), and it does not carry the Navigator's own cases or personas.
- It never writes, changes or deletes anything in the Mirror without the person's word naming the target, with a backup first. That rule is part of its prompt, as in the original.

## The Text

Written in the Core's CR, from the Navigator's Mirror Guide with what is the Navigator's taken out, following the Prompt Engineer's method; the Navigator reads it before the Core's preview. The app checks it against this CR's falsifier and against the app's own words (the names of the tabs, the buttons and Settings), since a guide that names a screen wrongly misleads more than none.

## As Built (2026-12-29, not seen running)

- **How do I Start** fixes `mirror-guide` in My Mirror's own Conversation with the persona choice (`withMirrorGuide`, `src/domain/myMirrorStart.ts`) before the Journey starts, so the message the button sends is already the Guide's. A persona the person already chose there stays.
- The choice is kept across a restart as every persona choice is (`persona-choices.v1.json`), which the test reads through the same parse; the restart itself was not run.
- Manual: `guide/personas.md` and its Portuguese pair, "Who answers in My Mirror?".
- The Guide's text, read in `mirror-mind@0.45.0-next.4`, already ends each answer with one next step and tells the person to use Start and set up after making a Journey.

## Verify Before Building

- **The Guide's routing.** Its keywords and description are a first proposal. In My Mirror the app's fixed choice makes routing moot; elsewhere the router decides, and a new Mirror's few Journeys give it less to confuse. To check, not assume.
- **The default model.** The other templates name `anthropic/claude-sonnet-4.6`. Whether the Guide names one is the Core's call, written in the request.
- **Existing Mirrors.** This changes only homes created from now on. Offering the Guide to an existing Mirror is a separate question, not asked here.

## Acceptance

Draft, to be confirmed by the Navigator when the Core answers. Tests first.

```text
Given a home created from now on
When its personas are listed
Then mirror-guide is there, named "Mirror Guide", with its description and routing keywords, beside the twelve

Given the Guide's prompt
When it is read
Then it states that nothing is written to the Mirror without the person's word naming the target and a backup first,
that it answers in the person's language, and it names no persona the template tree lacks

Given How do I Start pressed in a new Mirror, in pt-BR
When the turn ends
Then the Mirror Guide answers, in Brazilian Portuguese, confirms the language once and says where to change it

Given an existing Mirror
When it is opened
Then no persona was added
```

## Falsifier

A new Mirror opens without the Guide, or an existing Mirror gains a persona nobody asked for, or the Guide's text carries the Navigator's own personas or cases, or it writes to the Mirror without the person's word.

## Not Done

- Everything: nothing is built. The Core's part is a request, not sent.

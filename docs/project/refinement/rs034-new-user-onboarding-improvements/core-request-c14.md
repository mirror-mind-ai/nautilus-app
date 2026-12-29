[< RS034](index.md)

# Request to the Mirror Core: A New Mirror Starts in My Mirror, With the Mirror Guide (C14)

**From:** the Journey `mirror-desktop` (Nautilus App), RS034, Turn 4, for CR404 and CR420.
**To:** the Journey `mirror-core`.
**Written:** 2026-12-28. **Sent** by the Navigator the same day. **Answered:** 2026-12-29 (see "The Core's Answer" at the end).
**Authority:** this file is a request, not a change. The Navigator takes it to `mirror-core` and gives the word there.
Nothing in the Core was touched from the app's Journey. The Core was read, not run, on its `main` at `18a1fdc4`
(the merge of `release/v0.45.0-next.3`, the preview the app pins).

One change in what a new home holds, asked as one request because its parts only make sense together: a first Journey in
the person's language, a persona that answers there, and the link between the two.

## Why the Core Is Asked

What a new Mirror holds is the Core's: `createHome` (`ts/src/init/createHome.ts`) copies `templates/identity/` into the home
(`initUserHome`, `ts/src/init/init.ts`) and seeds from that copy. The app passes `homePath` and `userName` and nothing else
(`mirror-host/host.mjs`). Three things the Navigator decided on 2026-12-28 cannot be done from the app without the Core:

- The only Journey template is `personal-growth.yaml`. The Navigator wants the first Journey to be **My Mirror**, the place a
  person goes whenever they want help knowing what to do or setting up their Mirror.
- `createHome` has no language. The Journey's name has to reach the person in their language: "My Mirror", "Meu Mirror".
- A Journey can name its persona (`default_persona` in its metadata, read by `journeyDefaultPersona` in
  `ts/src/mirror/personaRouter.ts` as the turn's second choice), but the seed writes Journey rows with no metadata
  (`ts/src/seed/seed.ts`), so a template cannot name it.

## The Change

| # | Change | Today, on the Core's `main` at `18a1fdc4` |
|---|--------|---------------------------------------------|
| C14.1 | **The My Mirror Journey replaces Personal Growth in the template tree.** Id `my-mirror` in every language. Its description and briefing say what it is for: the place to ask the Mirror about the Mirror (what it is, how to start, how to set it up or change it), now and later, answered by the Mirror Guide. | `templates/identity/journeys/personal-growth.yaml` is the only Journey; the templates' `README.md` names it. |
| C14.2 | **The Mirror Guide persona in the template tree.** Id `mirror-guide`, name "Mirror Guide" in every language, `inherits_from: ego` like the others, with a description and routing keywords. Its text is in English and follows the rules in "The Guide's Text" below. | Twelve generic personas; no guide. |
| C14.3 | **A Journey template can name its default persona,** and the seed writes it to the Journey's metadata as `default_persona`. My Mirror names `mirror-guide`. A name that is not a persona of the tree is a seed error, so a home is never created with a Journey pointing at no one. | The seed writes a Journey row with no metadata. |
| C14.4 | **`createHome` takes an optional `language`.** `"en"` and `"pt-BR"` are carried; any other value, or none, seeds English. The language decides only My Mirror's name, description and briefing ("Meu Mirror" in Brazilian Portuguese); every other template stays as it is today, in English. How the tree carries the two texts (two files, or one file with a field per language) is the Core's to choose. A value that is not a string is refused before anything is written; its reason is the Core's to name. | `createHome({ homePath, userName })`. |

What stays: the twelve generic personas, the identity layers, and every existing home. `initUserHome` copies the templates
only into an empty identity folder, so a home that exists keeps its own copy and its `personal-growth`, and a later `mirror seed`
on it adds neither My Mirror nor the Guide. That is the reading; it is in the acceptance below so a test proves it.

`mirror init` in the terminal copies the same tree, so a Mirror made there also starts in My Mirror. Whether `init` takes a
language is the Core's to decide; the app does not need it.

## The Guide's Text

Written in the Core's CR from the Navigator's own Mirror Guide (`persona/mirror-guide` in their Mirror, made by hand on
2026-12-24), following the Prompt Engineer's method, with what is the Navigator's taken out. The Navigator reads the text
before the preview is cut. What it keeps and what it drops:

- **Keeps:** caring for this person's Mirror as one cares for a house; explaining before arranging; the person decides;
  never writing, changing or deleting anything in the Mirror without the person's word naming the exact target, one at a time,
  with `mirror backup` first; reading with the CLI, never the live database; saying what was read and what was not checked.
- **Drops:** the personas a new Mirror does not hold (Software Engineer, Analista SQL); the section on calling the Core's
  library from a script; the Navigator's own cases.
- **Adds:** guiding a person who does not know their Mirror yet, from its first message: what a Journey is, what a persona is,
  how to make their first Journey of their own, and that they can come back to My Mirror at any time.
- **Language:** it answers in the person's language, and in its first answer confirms that language once and says where to
  change it (in the app, Settings, the language for new Journeys). The app's first prompt names the language explicitly.
- **Default model:** the other templates name `anthropic/claude-sonnet-4.6`; whether the Guide names one is the Core's call.

## Acceptance, as the App Will Check It

```text
Given createHome with language "en"
When the home's Journeys and personas are read (readJourneyTree, listPersonas)
Then the Journeys are my-mirror, named "My Mirror", and no personal-growth;
the personas are the twelve and mirror-guide, named "Mirror Guide"

Given createHome with language "pt-BR"
When readJourney is called for my-mirror
Then its name is "Meu Mirror" and its description and briefing are in Brazilian Portuguese;
mirror-guide is named "Mirror Guide" and its text is the same as in English

Given createHome with no language, or with "fr"
When the home is read
Then it is the English home

Given createHome with a language that is not a string
When it is called
Then it is refused before anything is written, and the target does not exist

Given a home created from now on
When a turn in my-mirror reaches the Core with no named persona and the router names none
Then the Mirror Guide answers (journeyDefaultPersona returns mirror-guide)

Given a Journey template naming a default persona the tree does not hold
When createHome is called
Then it is refused with seed_failed and the target does not exist

Given a home created before this change
When it is opened, and when mirror seed runs on it
Then its Journeys and personas are unchanged: personal-growth stays, and neither my-mirror nor mirror-guide appears

Given the Guide's prompt
When it is read
Then it states the rule of the person's word naming the target with a backup first, the rule of the person's language,
and names no persona the template tree lacks
```

Several of the Core's own tests use `personal-growth` (`ts/test/seed/`, `ts/test/journey/`, `ts/test/conversation/`, and
others). Whether they keep it as a fixture or follow the template is the Core's to see.

## What the App Does With It

The app's part is RS034 Turn 4 and is not asked of the Core. The first-run screen passes the language (the system's, or the one
chosen for new Journeys) to `createHome` through `host.mjs`, and keeps it as My Mirror's language. A Mirror just created opens on
My Mirror, whose first screen has one button, **How do I Start**, with its label and prompt written by hand in English and
Brazilian Portuguese. The app fixes `mirror-guide` as the persona of My Mirror's Conversation, so the router never takes the turn
from the Guide there; the Core's `default_persona` is what holds when the app's choice is absent. No desk is made for the Guide at
the first start.

## Delivery

One Change Request in the Core, numbered by the Core when captured, built test first on a short branch cut from the Core's `main`,
with the Core's gates in a clean environment, merged with `--no-ff` when the Navigator closes it, not pushed. The app pins a
branch commit as a dev pin to build its part against it; the Core preview that carries it, and the official pin in the app, are
their own act. If `DESKTOP_API_VERSION` has to change for the new field, the Core says so in its answer.

## The Core's Answer (2026-12-29)

The Core built it as CR252 (RS018) and published the preview **`mirror-mind@0.45.0-next.4`** under the npm tag `next` (`latest` and `stable` stay 0.44.2). No migration; `DESKTOP_API_VERSION` stays 1. This is the official pin; it replaces the dev pin `2e4f5fa0` and the `0.45.0-next.3` pin.

| Pin | |
|-----|---|
| version | `0.45.0-next.4` |
| commit | `29cb277bc70bedde3ea0c4d3210f00749ef505a8` (merge of PR #90, tag `v0.45.0-next.4`) |
| tarball | `https://registry.npmjs.org/mirror-mind/-/mirror-mind-0.45.0-next.4.tgz` |
| sha256 | `7f4c38571326b5fafdd4dae3b33860227525c77fef166cb1fc045ab2c033fd91` |
| integrity | `sha512-WK9aeIjhsc2IcNTjs/dZiUbOUJaLscbNH5zLewzm6HUx89ntr60cjoPfHWfK0u33IgDsx+lNK2/TxlX5ZfcXaA==` |

**As built.** C14.1 and C14.2: a new home starts in `my-mirror` ("My Mirror"), with `mirror-guide` ("Mirror Guide") among twelve personas; the texts are in English, and My Mirror also in Brazilian Portuguese ("Meu Mirror", in `templates/locales/pt-BR/identity/journeys/my-mirror.yaml`). C14.3: a Journey template can name its default persona; a name the home lacks is a seed error and `createHome` refuses with `seed_failed`. C14.4: `createHome({ homePath, userName, language? })` accepts exactly `"en"` and `"pt-BR"`, seeds English otherwise, refuses a non-text value with `invalid_language` before writing, and answers `language`, the language seeded. Homes made before do not change: neither opening nor `mirror seed` adds My Mirror or the Guide.

The Guide's text was edited by the Core after the Navigator's reading of 2026-12-28 (the four adjustments).

**Arrived with it, from another contributor (PR #88), and the app has to handle:**

- `previewJourneyDeletion` has two new counts, `contents.consolidations` and `kept.consolidation_changes`, inside the digest. The deletion screen has to show them; without that it deletes saying less than the Core knows.
- `readJourneyDeletionCopies(dbPath, { journeyId })` answers `{ folder, outsideHome, archives }`: the folder of the deletion's backup, whether it lies outside the home, and how many files hold the Journey. The receipt of `deleteJourneyWithRecords` carries the same as `copies`.
- CR233 (in the previews since next.1): `deliverMirrorContext` and `forgetMirrorContext` no longer copy the database before acting. A `StatementRefusedError` from either is a Core defect; the Core asks for a report.

**Not done by this answer.** The pin on `main` is still `0.45.0-next.3`; switching it, the first-run screen passing the language, the **How do I Start** button and the fixed persona are the app's, in RS034 Turn 4 and in a separate CR for the deletion screen.


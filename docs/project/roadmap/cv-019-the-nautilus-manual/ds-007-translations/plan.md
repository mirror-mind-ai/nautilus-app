[< Story](index.md)

# Delivery Story Plan - CV-019.DS-007

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposed on 2026-12-20, after DS-006 closed and `main` was pushed (`621661ed`). Nothing is built.

## Objective

Give the English manual (eight pages, about 5,300 words) its Portuguese, beside it and outside the bundle, with a check that lists the
pages that fall behind. In the simplified measure of 2026-12-20: write each page from its English, check by structure, no runs of the
questions (the agent reads English only).

## Prepare

- **What the capability already decided** (CV-019, Design): `docs/manual/pt-BR/` with the English tree and file names; `source:` hash in
  each file; a test that lists drift and never fails a build; the agent writes each page by hand and keeps both in step; the reader
  chooses from the root index; the rule goes into `AGENTS.md`.
- **The hash.** The open question of the design is settled here, proposed: the hash is SHA-256 of the English page's text without its
  `covers:` front matter and its HTML comments, with whitespace normalized. A reformat or a changed `covers:` does not mark a pair stale;
  a changed word does.
- **What does not translate.** What the app shows stays as the app shows it, in English, in bold or backticks (`Connect`, **Take to the
  Composer**, "This Journey conversation could not be loaded"), because a person looks for those words on the screen. Paths, commands,
  hosts, alphas, CR names and file names stay. Everything between them is Portuguese.
- **The tests the English already has do not read `pt-BR/`.** The structure and facts tests read `guide/`, `reference/` and
  `troubleshooting/` only; the Portuguese needs its own structural test (every English page has its pair, the `source:` is present,
  the link back resolves, the UI strings quoted in English appear unchanged, no "Software Zen").

## Scope, in order

1. **TS-1, the drift check.** A pure function over (English text, `source:` of the pair); a script and `npm run manual:translations`;
   a line in the `release_deploy prepare` confirmation, as the Manual line has. Tests first.
2. **TS-2, the rule and the door.** `AGENTS.md`, the root `index.md`, the back-links, and a test that `pt-BR/` is not a bundle part.
3. **US-1 to US-3, the pages**, three batches in the order the capability fixed (install and privacy first, then the daily use, then
   settings, the boundary and troubleshooting). Each page: written by hand from the English, hash taken, drift check run, the quoted UI
   strings checked by the structural test. The Navigator may read any page; none waits for him.

## The one decision

The glossary, because the app's words are English and the prose is Portuguese. Recommended: **Journey** stays (it is the product's
word, in the app and in the Mirror's own Portuguese texts); **Conversation** becomes *conversa* in prose and stays `Conversation` when it
quotes the screen; **Agentic/Journey Field**, **Canvas**, **Memory**, **Briefing**, **Composer**, **Activity** stay in English as tab and
control names; **turn** becomes *turno*; **compaction** becomes *compactação*; **Mirror** stays. The Navigator corrects the list, and the
list goes at the top of the first Portuguese page's batch as a record, not into the pages.

## Non-Goals

No other language. No machine translation in batch. No change to an English page (a defect found while translating is recorded and
shown to the Navigator, and the English changes in its own commit). No question of the acceptance set in Portuguese: the agent answers
in the person's language from the English.

## Gate

Eight Portuguese pages, each with a current hash; `manual:translations` lists none behind on `main`; the structural test of the
Portuguese is green; the suites on the merged result; the Navigator has read at least the first page of each batch.

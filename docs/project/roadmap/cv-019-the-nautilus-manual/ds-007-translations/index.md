[< CV-019](../index.md)

# CV-019.DS-007 - Translations

**Status:** ✅ Done, 2026-12-20, merged into `main` with `--no-ff` as `c0e35fb1`. All eight English pages have their Portuguese pair, the drift check lists none behind, and the sixteen changes of the first review were applied on the Navigator's word. Not read by the Navigator, and no test judges the prose. Suites on the merged result in a clean environment: frontend 4,405 passed (the two stray `.tmp` render tests of the shared checkout, ignored by Git, fail), Rust 719 passed. The English did not change, so no run of the questions was repeated. No push, release or publication.

## Outcome

A person who reads Portuguese finds the whole manual in Portuguese, one page for each English page, and the project knows at any time which
translations have fallen behind. The agent keeps reading only the English; nothing here is shipped with the app.

## Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-007.TS-1 | The Drift Check | Technical Story | Each `pt-BR` page opens with `source: <hash>` of its English original; a script lists the pages whose hash no longer matches, in `npm run manual:translations` and in `release_deploy prepare`; it warns and blocks nothing |
| CV-019.DS-007.TS-2 | The Rule and the Door | Technical Story | The rule that whoever changes an English page changes its pair is in `AGENTS.md`; the root `index.md` offers `English · Português`; each Portuguese page links back to its original; `pt-BR/` is not in the bundle |
| CV-019.DS-007.US-1 | Installing, and What Stays on My Machine | User Story | The Portuguese of the index, `install-and-update.md` and `what-stays-on-my-machine.md` |
| CV-019.DS-007.US-2 | Journeys, and the Journey Field | User Story | The Portuguese of `journeys-and-conversations.md` and `the-journey-field.md` |
| CV-019.DS-007.US-3 | Settings, the Boundary and Troubleshooting | User Story | The Portuguese of `settings.md`, `what-the-app-and-the-core-do.md` and `when-a-turn-goes-wrong.md` |

## Glossary, decided 2026-12-20 (the Navigator: "aprovado como recomendado")

Journey and Mirror stay in English; Field, Canvas, Memory, Briefing, Composer and Activity stay as the names of tabs and controls; what the
app shows on screen is quoted in English (`Connect`, "This Journey conversation could not be loaded"); *conversa* in prose and `Conversation`
when it quotes the screen; *turno*; *compactação*. Paths, commands, hosts, alphas, CR names and file names stay.

## TS-1, 2026-12-20

`scripts/manual_translations.mjs` (`npm run manual:translations`) reads the eight English pages (the root index and the shipped parts) and
`docs/manual/pt-BR/` beside them, and lists each pair that is `missing` or `stale`. A page's hash is the SHA-256 of its text without the
front matter and the HTML comments, whitespace normalized: a reformat or a changed `covers:` keeps a pair current, a changed word does not.
`release_deploy prepare` puts the list in its confirmation ("Portuguese pages behind their English (a warning, this blocks nothing)"), and
says nothing when none is behind. Eleven tests, the red ones seen first (the module did not exist); `releaseDeploy.test.mjs` and the TS-2
tests of DS-006 still pass.

Today it lists all eight as `missing`: that is the queue the three batches will empty. Until the first Portuguese page exists, every
`prepare` will show eight lines, which is true and is the cost of not hiding the queue.

## TS-2, 2026-12-20

The rule is a bullet of `AGENTS.md` (beside the one that keeps the manual true): the pair is changed by hand in the same turn, the `source:`
hash is taken again, a pair left behind warns and never blocks, and the Portuguese does not ship. The root `index.md` opens with
the line `English · Português`, with Português linking to `pt-BR/index.md`, and `pt-BR/index.md` opens with the same line, English linking back to the root index.

**`pt-BR/index.md` is already written** (it was in US-1's list), because a door that leads nowhere is worse than none on GitHub. Its
entries for pages not yet translated link to the English original and say "(em inglês)"; US-1 to US-3 turn each into a link to its
Portuguese page as it appears (a link is not part of the hash, so that edit is not drift). The drift check now lists seven pages missing.

Six tests in `manualTranslationRule.test.mjs`, four of them red first (the rule, the door and the Portuguese index did not exist). The two
guards that pass from the start say what must stay true: no resource of the bundle names `pt-BR`, and no Portuguese file exists without an
English pair. The bundle test already refused anything that is not a declared part, so `pt-BR/` could not ship by accident.

## US-1, 2026-12-20

`pt-BR/guide/install-and-update.md` and `pt-BR/guide/what-stays-on-my-machine.md`, written by hand from the English and with the approved
glossary (Journey and Mirror stay; *conversa*; the app's words in English, as `Connect`, **Open Anyway**, "Install Nautilus again"; paths,
commands, addresses and alphas unchanged). The index now links to both. The drift check lists five pages missing, none stale.

`manualPortuguesePages.test.mjs` checks every Portuguese page that exists, so the next batches add no test: its hash is current, it links
back to its English page, its addresses, backticked tokens and code blocks equal the English's, the app's quoted words stay in English,
its relative links resolve, no brand. Seen working: breaking a Portuguese page (a code token, an address, a quoted warning) failed the
tests, and the page was restored. The tests were not red first, since the pages they check did not exist before them; the proof is the
mutation.

Read by the author only: the Portuguese prose has not been read by the Navigator, and no test judges it.

## US-2, 2026-12-20

`pt-BR/guide/journeys-and-conversations.md` and `pt-BR/guide/the-journey-field.md`, written by hand with the approved glossary. The
words kept in English because the app shows them: **Need you**, **Compact now**, **Take to the Composer**, **Copy full path**, **Open**,
**Reveal File...**, **Open file**, **Open containing folder**, "turn ended", "The Journey's folder is not known.", "This file is larger
than the viewer shows: 1 MiB for text, 20 MiB for an image."; the tab names Field, Canvas and Conversation; the altitudes `operational`,
`tactical` and `strategic`. The Portuguese index links both. The drift check lists three pages missing, none stale; the 173 tests of the
manual pass, the Portuguese-pages test among them without a new line.

Not read by the Navigator, and no test judges the prose.

## US-3 and the first review, 2026-12-20

`pt-BR/guide/settings.md`, `pt-BR/guide/what-the-app-and-the-core-do.md` and `pt-BR/troubleshooting/when-a-turn-goes-wrong.md`, written by
hand. All eight English pages have their Portuguese pair, the drift check lists none behind, the Portuguese index links every page, and the
185 tests of the manual pass.

The `revisora` persona then read the eight Portuguese pages and delivered [`review-pt-BR-1.md`](review-pt-BR-1.md): sixteen occurrences with
a numbered "de → para" list, none applied. The author and the reviewer are the same agent in the same conversation, which the review says.

[< CV-019](../index.md)

# CV-019.DS-007 - Translations

**Status:** 🟡 Planned, 2026-12-20. The [plan](plan.md) waits for one decision of the Navigator (the glossary). No branch yet.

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

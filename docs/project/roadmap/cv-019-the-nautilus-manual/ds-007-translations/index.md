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

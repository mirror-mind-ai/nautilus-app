[< Parent](../index.md)

# CV-015.DS-001.TS-1 - One Subject Module on Each Side

**Status:** ✅ Done as Part 1 of DS-001. Validated by the Navigator in the dev app on 2026-12-21 ("Parte 1 Validada"), with the six steps of the test guide done. The code lives on the branch
`cv-015-ds-001-one-persona-end-to-end`, which never reaches `main`; what it proved is carried by Part 2.
**Type:** Technical Story (Part 1)

---

## Technical Story

In order that a persona conversation travel the conversation machinery without renaming its schemas,
As the app's TypeScript frontend and its Rust shell,
I want one module on each side that makes a persona key and reads any key as a Journey or a persona,
So that the reserved prefix is known in exactly two places and no seam compares strings.

## Outcome

A TypeScript module (proposed `src/domain/conversationSubject.ts`) and a Rust module (proposed
`src-tauri/src/conversation_subject.rs`) with the same contract:

- the reserved prefix as one constant;
- `personaSubjectKey(personaId)` gives the key a persona conversation uses wherever the machinery
  says `journeyId`;
- `readSubject(key)` answers `{ kind: "journey", journeyId }` or `{ kind: "persona", personaId }`, and
  refuses a key with the prefix and nothing after it, or a persona id the sanitizer would change.

The key fits `sanitize_journey_id` (`main.rs`) and the frontend's id pattern, so every structure that
treats `journeyId` as opaque carries it unchanged: thread, generations, run authority, turn
correlation, turn journal, outbox, process registry, provisioning leases and control-plane files. The
module documents the naming debt: those fields and folders still read `journeyId` and
`journey-threads/`, by decision, to keep the stabilised schemas untouched.

## Acceptance Behavior

```text
Given a persona id such as "estrategista"
When the persona key is made and read back on either side
Then it reads as that persona, and the TypeScript and Rust answers agree

Given any key without the prefix
When it is read
Then it reads as a Journey with the same id, so every Journey key reads as before

Given the prefix alone, or a persona id with characters the sanitizer refuses
When it is read or made
Then it is refused, not turned into a Journey

Given the source of the app outside the two modules
When it is searched for the prefix literal
Then it is not found
```

## Scope

- The two modules, their tests, and one shared table of cases both test suites read, so the sides
  cannot drift.
- A source guard test for the last acceptance case, in the style of the repository's existing source
  guards.

## Out Of Scope

- Calling the modules from any seam (TS-3, TS-4).
- The Core-facing translation to the fixture Journey (TS-2), which lives in the Rust module's
  bridge side and is deleted by TS-8.
- Renaming `journeyId` or any persisted field or folder.

## Validation

Vitest and Cargo in a clean environment with a throwaway `HOME`.

## Evidence (2026-12-21)

- **Where.** `src/domain/conversationSubject.ts` and `src-tauri/src/conversation_subject.rs`, both
  reading `src/domain/conversationSubject.cases.json` (17 cases of making a key, 16 of reading one);
  tests in `src/tests/conversationSubject.test.ts` and the Rust module's own tests.
- **The contract, as built.** A persona id is a key only in the Core's grammar for a new persona id
  (`isKebabSlug`: lowercase letters and digits in runs joined by single hyphens) and only while the
  whole key fits 80 characters, the longest Journey id the frontend's patterns take; so the longest
  persona id is 71. A key without the prefix reads as the Journey it always was, unvalidated, as
  before. A key with the prefix and no valid persona id after it is refused, never read as a Journey.
  `fixture-persona-<id>` and `persona-<id>` (one hyphen) read as Journeys.
- **Production ids fit.** The 30 persona ids of the production home, read without changing it, are
  all kebab slugs, the longest of 19 characters.
- **Fit.** Every key made passes `sanitize_journey_id` (Rust) and both frontend `JOURNEY_ID` patterns,
  which the test reads from their source.
- **The guard.** It reads `src/`, `src-tauri/src/` and `mirror-host/` (`.ts`, `.tsx`, `.rs`, `.mjs`,
  outside `tests/` and `node_modules/`). Checked to bite: a `persona--` comment added to
  `mirror_host_bridge.rs` made it fail naming that file, and the file was restored.
- **Red, then green.** Both sides failed first against empty functions (39 frontend cases, 3 Rust
  tests), then passed.
- **The Rust module** carries `#![allow(dead_code)]` until TS-3 calls it, as `mirror_home.rs` did
  while its slices landed.

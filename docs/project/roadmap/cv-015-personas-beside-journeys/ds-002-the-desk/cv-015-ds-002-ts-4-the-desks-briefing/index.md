[< Parent](../index.md)

# CV-015.DS-002.TS-4 - The Desk's Briefing

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented on 2026-12-21 on the branch `cv-015-ds-002-the-desk` (`bae23367`, real-host proof `cdafe6c6`).
The frontend test holding the appendix's words was written first and seen failing; the native tests of
`persona_briefing.rs` were written with the module, not seen failing first. The placement extracted from the
Journey's module keeps TS-6's fixture and every CV-017 test green. On the real Core a briefing is written whole,
read back, refused when stale (`persona_changed`), unknown or empty, and its stamp moves on every write.
**Type:** Technical Story

---

## Technical Story

In order that every desk works under the same agreement, brought up to date by the app,
As the app's frontend and native side,
I want to compose the desk's Language and Working Agreement sections and write them into the persona's
briefing through the Core, keeping every other line,
So that the agent at a desk reads how the desk works, and a new version of the app reaches every desk.

## Outcome

`src/domain/personaDeskAgreement.ts` with the appendix's words in English and Brazilian Portuguese; the
section placement extracted from `journeyWorkingAgreement.ts` into one function both briefings use; the
Rust commands `read_persona_briefing` and `write_persona_briefing` over `readPersonaBriefing` and
`writePersonaBriefing`, checked before (same `updatedAt`) and after (text kept).

## Acceptance Behavior

```text
Given an empty persona briefing
When the app writes its sections in Portuguese
Then the briefing is exactly the Language and Working Agreement sections of the appendix, in Portuguese

Given a briefing with a Description, a Desk and a Trails section the agent wrote
When the app writes its sections again in a newer version
Then only those two sections change, every other line and the line endings stay

Given the briefing changed after the app read it
When the app writes
Then nothing is written, and the refusal says why

Given a Journey's briefing
When its sections are written after the extraction
Then every CV-017 test passes unchanged
```

## Scope

- The composer, the shared placement, the two commands, a real-host test writing and reading a persona
  briefing on the dev pin.

## Out Of Scope

- A view of the briefing (DS-004's Settings).

## Validation

Vitest for the words and the placement; Rust tests for the commands; the real-host test.

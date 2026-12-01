[< Parent](../index.md)

# CV-017.DS-002.TS-1 - The Fixed Text as One Constant

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 (validation accepted; debt review deferred, five items).

Built on 2026-11-30 (`81b8a3d0` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** Technical Story

---

## Technical Story

In order that every new Journey carry the same working agreement,
As the app's domain,
I want the Language and Working Agreement sections composed by one pure module from the slug and the language,
So that the text is tested, placed the same way every time, and changes only visibly.

## Outcome

`src/domain/journeyWorkingAgreement.ts` composes the two sections in the words of the
[plan's appendix](../plan.md#appendix-the-fixed-text-as-drafted), as the Navigator approved them. The
slug and the language are the only facts put in; English (`en`) is the default until DS-003 gives the
form a language. `withFixedSections` places them in a briefing: a section with the same name is replaced
where it is, a missing one goes before `## Current focus` (at the end when there is none), and every
other line and the line endings stay as they were. The briefing's `## ` sections are read by
`briefingSections` (`src/domain/journeyBriefing.ts`), which skips headings inside fenced blocks.

## Acceptance Behavior

```text
Given a slug and a language
When the two sections are composed
Then they are exactly the approved text for that slug, within 3,000 characters

Given the Core's text for a new Journey, or a briefing that already has the sections
When the sections are placed
Then they sit before Current focus or replace their namesakes, and no other line changes
```

## Validation

`src/tests/cv017Ds002Ts1FixedText.test.ts`, 12 tests: the exact text, the default language, another
language, the 3,000-character bound (2,125 characters for a 12-character slug), no long dash, the
placement into the Core's new text, idempotence, replacement in place, a missing section added beside
the present one, the end of a briefing without Current focus, Windows line endings, and a fenced
heading.

[< Parent](../index.md)

# CV-017.DS-002.TS-3 - The Briefing Check

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 (validation accepted; debt review deferred, five items).

Built on 2026-11-30 (`3f889240` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** Technical Story

---

## Technical Story

In order that the person can see whether a briefing is whole without approving anything,
As the app's domain,
I want a pure check over the briefing the panel already reads,
So that what it holds is reported the same way every time.

## Outcome

`src/domain/journeyBriefingCheck.ts` reports which of the six sections are present (Description,
Language, Working Agreement, Agentic Field, Trails, Current focus; also `Descrição`, `Campo Agêntico` and
`Trilhas`, in any case), whether the app's two sections are the text it writes for this Journey
(`as_written`, `changed` or `missing`), the language the Language section names, and the size in
characters, with `long` above 12,000. Line endings and spaces at the ends of lines are not changes.

## Validation

`src/tests/cv017Ds002Ts3BriefingCheck.test.ts`, 10 tests.

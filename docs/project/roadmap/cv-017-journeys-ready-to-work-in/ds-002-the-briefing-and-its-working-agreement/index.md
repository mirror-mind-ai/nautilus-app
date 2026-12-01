[< CV-017](../index.md)

# CV-017.DS-002 - The Briefing and Its Working Agreement

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 (validation accepted; debt review deferred, five items).

Pulled on 2026-11-30 with `delivery_story` as its flow unit; [its plan](plan.md) was approved by the
Navigator the same day ("aprovo o plano. Implemente."). TS-1, TS-2, TS-3 and US-1 are built on the branch
`cv-017-journeys-ready-to-work-in`; TS-4, the measured turns, waits for the Navigator in the dev app. The
[test guide](test-guide.md) holds the validation route, the measured turns and the evidence.

## Outcome

A new Journey's briefing carries the app's fixed parts unchanged (the working agreement and the
language section) and the agent's written parts (Description, Campo Agêntico, Trilhas). A
deterministic check says after the fact whether the briefing is whole, with no approval step, and real
turns show whether the agreement holds.

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-002.TS-1 | The Fixed Text as One Constant | Technical Story | The working agreement (what to document by the triad, the five working terms, the end-of-turn review with its canvas clauses and the learning of corrections into `process/agreements.md`, the precedence) and the language section are one pure, tested module | ✅ Done |
| CV-017.DS-002.TS-2 | A Write Path Into the Briefing | Technical Story | The app writes a Journey's briefing by running the embedded Core's `mirror identity set journey <slug> --file`, with no Core change; how the agent's written parts reach the same briefing is measured on a clean machine, not assumed | ✅ Done |
| CV-017.DS-002.TS-3 | The Briefing Check | Technical Story | A pure check over the briefing read today (CR263) reports the sections present, the language section and the size, the size as a discreet nudge with no hard limit | ✅ Done |
| CV-017.DS-002.US-1 | Read the Briefing and What the Check Found | User Story | In the Journey Briefing panel the person reads the briefing and the check's findings, and nothing asks them to approve it | ✅ Done |
| CV-017.DS-002.TS-4 | The Agreement Holds in a Turn | Technical Story | Measured turns on a test Journey: the review touches nothing when nothing durable happened and updates the right file when something did, a deliberate conflict resolves to the Journey's agreement, and the agreement holds after a delta delivery and after a compaction | ✅ Done |

## Order

TS-1 needs nothing and can be written first. TS-2 needs no Core work: the embedded Core already writes a
briefing (corrected on 2026-11-30, see the capability index), so it is an app-side change. TS-3 needs
TS-1. US-1 needs TS-3. TS-4 needs TS-1 and TS-2 and closes the story.

## Notes From the Exploration

- The fixed text appears only in the briefing, not in the opening message.
- The working terms are defaults the person can change; a change is learned into
  `process/agreements.md`.
- The briefing is the index and the files are the content, so the written parts stay short.

## Done Condition

Every story above is done, the briefing of a Journey set up in the dev app passes the check, and the
measured turns of TS-4 are recorded with what held and what did not.

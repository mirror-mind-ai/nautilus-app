[< CV-015](../index.md)

# CV-015.DS-003 - The Role Knows the Territory

**Status:** ✅ Done on 2026-12-22: validated by the Navigator with one reservation, merged into `main` as `fa0a3f19` and the Core's RS014 (CR240, CR241) into its `main` as `61d44307`; neither pushed nor released

Pulled on 2026-12-22 at the Navigator's word ("Planeje em detalhes a DS-003 da CV-015"), the same day
DS-002 closed `done`. Planned in [the plan](plan.md), with [its test guide](test-guide.md) and the
[request to the Core](core-request-c7-c9.md). Built on 2026-12-22: the Core's RS014 on the branch `rs014-the-territory` (`665061c1`, not merged), the app on `cv-015-ds-003-the-territory` (worktree `~/.cache/nautilus-cv015`, `f585f686`).

---

## Outcome

A persona at its desk sees the Journeys the person has in motion: a tree of their names, the stage each
is at and a line of what it is about, delivered with the persona's full context and again only when a
Journey changes, never in a Journey's turn. Asked about a subject that belongs to none, it proposes
creating a Journey or asks where the subject belongs. The Mirror now learns from a persona's
conversation as it does from a Journey's; each memory goes to the Journey it concerns when it clearly
concerns one in motion, and to none otherwise, always with the persona and the conversation it came
from. In that Journey's Memory view the memory shows the persona's name and opens the persona's
conversation. A Journey conversation, its memories and the persona routed inside it behave as before.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-003.TS-1](cv-015-ds-003-ts-1-the-core-gives-a-held-persona-the-territory/index.md) | The Core Gives a Held Persona the Territory | Technical Story (Core) | A held persona's turn carries the panorama of the Journeys in motion, on its full load and again only when revised; the learning pass learns from a held persona's conversation and files each memory under the Journey it concerns from that list, or none (C7, C9) | ✅ Done |
| [CV-015.DS-003.TS-2](cv-015-ds-003-ts-2-the-dev-pin-follows-the-cores-territory-branch/index.md) | The Dev Pin Follows the Core's Territory Branch | Technical Story | The worktree embeds the Core branch of TS-1 through the dev pin, and every suite and the real-host tests pass on it unchanged | ✅ Done |
| [CV-015.DS-003.TS-3](cv-015-ds-003-ts-3-the-journey-turn-and-its-memories-stay-as-they-are/index.md) | The Journey Turn and Its Memories Stay as They Are | Technical Story | Tests pin the Journey's turn request, the learning request and the Memory view's targets before any change, and fence persona keys away from every Journey-registry consumer after | ✅ Done |
| [CV-015.DS-003.TS-4](cv-015-ds-003-ts-4-the-way-back-from-a-memory-to-its-persona/index.md) | The Way Back From a Memory to Its Persona | Technical Story | A memory born in a persona's conversation finds that persona's place through the subject module, and every memory's persona is shown by its name | ✅ Done |
| [CV-015.DS-003.US-1](cv-015-ds-003-us-1-the-persona-answers-knowing-the-territory/index.md) | The Persona Answers Knowing the Territory | User Story | In the dev app, a persona at its desk names the Journeys in motion and their stage without being told, and proposes a Journey for a subject that has none | ✅ Done |
| [CV-015.DS-003.US-2](cv-015-ds-003-us-2-what-a-persona-learns-returns-to-its-journey/index.md) | What a Persona Learns Returns to Its Journey | User Story | In the dev app, a memory from a persona's conversation appears in the Memory view of the Journey it concerns, with the persona's name, and opens the persona's place | ✅ Done |

## Order

TS-1 is the Core's, under its own authorization in `mirror-core`, and can start as soon as it is given.
TS-3's pinning tests are written first, before any app change, and close after US-2. TS-4 is pure and
can be built before TS-1 lands. TS-2 needs TS-1's commit. US-1 needs TS-2; US-2 needs TS-2 and TS-4.
The Navigator validates once, at the end of the story.

## Decisions to Confirm

The plan lists eleven, each with its proposal and the alternative it sets aside: what the panorama
carries (D1); its full and delta rhythm (D2); every held persona reads it whole (D3); where it sits and
where it never goes (D4); C8 leaves DS-003 for lack of a reader (D5); which conversations are learned
from (D6); each memory's Journey chosen from the list, or none (D7); the way back in the Memory view
(D8); the manual (D9); the Core's delivery as RS014, merged without a release (D10); and the branch
(D11).

## Open Reservation

Validated by the Navigator on 2026-12-22 with one reservation: no memory was created in the dev run, so a memory born
in a persona's conversation, filed under a Journey from the panorama and shown in that Journey's Memory view with the
persona's name and the way back, has not been observed. It is to be observed in production after the Core's release and
the official pin (the corrected step 5 of the test guide is the way). The story was closed `done` on the Navigator's word with the reservation open: the app branch `cv-015-ds-003-the-territory`
was merged `--no-ff` into `main` as `fa0a3f19` and the Core's `rs014-the-territory` into its `main` as `61d44307`, with every
suite green on the merged results (app: tsc, vitest 4,557 passed, vite build, cargo 772 passed, 17 real-host tests; Core:
typecheck, lint with its old warning, 4,132 of 4,136 tests with the one known failure at `diagnose.test.ts:320`).

## Done Condition

In the dev app on the dev pin, bound to the rehearsal home with the Journeys the agent prepared, the
Navigator asks the Strategist at its desk about their fronts and gets an answer that names those
Journeys and their stage; brings a subject that belongs to none and is offered a new Journey or asked
where it belongs; after the conversation has been quiet for half an hour and a learning run has passed,
finds a memory of it in the Memory view of the Journey it spoke about, with the Strategist's name, and
opens the Strategist's place from it; and finds no memory filed under a Journey it did not concern. A
Journey conversation turns and is learned from as before, with every suite green. The story's work
reaches `main` when the Navigator closes it; the Core changes it uses are released once, after C10, by
the Navigator's strategy of 2026-12-21.

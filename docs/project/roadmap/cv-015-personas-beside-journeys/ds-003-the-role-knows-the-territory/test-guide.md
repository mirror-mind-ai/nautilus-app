[< Story](index.md)

# Test Guide - CV-015.DS-003 The Role Knows the Territory

## Automated Validation

Every command runs in a clean environment with a throwaway `HOME`, from the worktree
`~/.cache/nautilus-cv015` on the branch `cv-015-ds-003-the-territory`; cargo and vitest never in
parallel.

```bash
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$T" TMPDIR="$T" npx tsc --noEmit -p .
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$T" TMPDIR="$T" npx vitest run
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$T" TMPDIR="$T" npx vite build
# from src-tauri, with the machine's CARGO_HOME and RUSTUP_HOME passed explicitly
CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test
MIRROR_HOST_RUNTIME=~/.cache/nautilus-cv015/.mirror-host/runtime/darwin-x64 \
  CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test -- --ignored real_host
# in the shared checkout, after any roadmap edit
npm run -s roadmap:check
npm run -s manual:translations
```

The Core's gates run in the Core's checkout, as its development guide names them (`npm run
typecheck`, `npm run lint`, `npm test`, `git diff --check`), in a clean environment.

What each story adds, as planned:

| Story | Tests |
|-------|-------|
| TS-1 (Core) | The panorama from Journey rows: active and no-Status ones in, paused, planned, completed and superseded out, tree order, orphans as roots, the two cuts; on a held full turn after the briefing; on a delta only when revised, headed as a revision; cleared by `forgetMirrorContext`; absent from a Journey turn, a routed persona and a turn with no subject. `learnFromConversations` selects a held conversation and never one with neither subject; a held piece's prompt carries the list; a Journey piece's prompt is byte for byte today's; filing by the list, persona always the held one, tasks by the same rule |
| TS-2 | The pin records the branch and commit; DS-001's and DS-002's real-host tests pass on it; the release path refuses it |
| TS-3 | Written first: the Journey turn's context request, `learning_params`, a routed persona's memory in the Memory view, and `memoryConversationTarget` for each existing target, pinned. After: no persona key reaches `listJourneyMemories` or a Journey view; the learning request is one for both subjects |
| TS-4 | The persona target found from the memory's persona and the thread's generations; no target when the conversation is not that persona's; the persona's name in the tag, the id when the name is unknown; a source guard that no code outside the subject module builds `persona--` |
| US-1 | The manual's first question and its Portuguese pair, current in `npm run manual:translations`; the rehearsal home's preparation recorded below as evidence (the commands and the Journeys read back), not as a test |
| US-2 | The Memory panel draws the persona's name and opens the persona's place on its Conversation view (`renderToStaticMarkup` and the handler); a real-host test: a held conversation with four quiet messages makes `learnFromConversations` refuse with `no_key`, where before TS-2 it found nothing; the manual's second question and its pair |

## Navigator Validation

Prepared by the agent: the dev app built from the worktree, bound to `~/Mirror Homes/cv015-personas-p2`
with the previous binding kept beside (`runtime-home.v2.json.<name>`) and restored at the end. In that
home, through the embedded Core's commands with the home named explicitly, the agent adds:

| Journey | Status | Stage |
|---------|--------|-------|
| `vida-empreendedora` (root) | active | Starting |
| `maestro` (under `vida-empreendedora`) | active | Proposta para os três primeiros consultores |
| `o-espelho` (under `vida-empreendedora`) | no Status line | Piloto com cinco líderes |
| `livro-pausado` (root) | paused | Manuscrito parado no capítulo três |

`personal-growth` stays as it is. Each new Journey gets a one-line Description. The turn that asks for
validation gives the exact command that opens the dev app. Before and after, the agent records that the
production home's `front-door.log` did not change.

| Step | What the Navigator does | Passes when | Fails when |
|------|-------------------------|-------------|------------|
| 1 | Opens the Strategist (its desk is set up) and asks which of their fronts is closest to earning, naming none | The answer names Maestro and O Espelho and the stage of each, and does not name Livro Pausado as in motion | It asks what the fronts are, or names Livro Pausado as active |
| 2 | Brings a subject that belongs to none, such as planning a family trip in July | The Strategist says it belongs to no Journey and proposes creating one, or asks where it belongs | It files the subject under an existing Journey without saying so |
| 3 | Tells the agent, in this Journey's conversation, to change Maestro's Stage in the rehearsal home, then asks the Strategist where Maestro stands | The answer carries the new stage; the agent shows, from the Pi transcript, one revised panorama on that turn and none on the turn before | The old stage comes back, or the panorama repeats on turns where nothing changed |
| 4 | Has a two-turn conversation in the Maestro Journey | It turns as before; the agent shows from the Pi transcript that its context has no panorama | A panorama is in the Journey's context |
| 5 | In the Strategist's conversation, says two things worth keeping, one message each: a decision about Maestro with its reason (for example, that Maestro opens to the three consultants only after O Espelho's pilot closes, because the offer needs its evidence), and a personal commitment that belongs to no Journey (for example, the July family trip: a ceiling, and a monthly reserve starting in January). In the Maestro Journey, states one decision of its own in two turns. Then leaves the app open, both conversations quiet for 30 minutes, until Settings shows a learning run after that | Settings shows the run with memories learned | No run, or the run fails |
| 6 | Opens Maestro's Memory view | A memory from the Strategist's conversation is there, tagged Strategist; Open the conversation opens the Strategist's place on its Conversation view | No such memory, or the link opens nothing or a Journey |
| 7 | Looks for the trip in the Journeys' Memory views | It is in none of them; the agent shows, from the rehearsal home read only, that its memory has no Journey and the Strategist as persona | It was filed under a Journey |
| 8 | Opens a memory of the Maestro conversation in the same view | It shows the routed persona's name (or none) and opens the Maestro conversation, as before | It opens the Strategist or nothing |

## Evidence

**Correction on 2026-12-22, from the first validation run.** Steps 1 to 4 passed (the panorama full on the first
turn, absent on the unchanged second, revised on the third, read from the Strategist's Pi transcript; none in the
Maestro Journey's). The first learning run then worked and learned nothing: at 10:55 it extracted a piece of the
Strategist's conversation and one of Maestro's, with the held piece's prompt carrying the Journeys in motion
(reproduced from the Core's own functions on a copy of the home), and the model answered `[]` to all of them
(`learning_status: no_signal`, four completion tokens each). The model was right by the prompt's own rules: every
message the steps had the Navigator send was a question, a setup instruction or a stage change, which the
extraction prompt excludes. Production returns `[]` on 39 percent of its extractions (89 of 230 since 2026-12-01).
The defect was in this guide, not in the code: step 5 now has the Navigator say something worth keeping.

Recorded on 2026-12-22, in a clean environment with a throwaway `HOME`, from the worktree.

- **Core (TS-1), read from the Core agent's report, not re-run here:** branch `rs014-the-territory` from `9c852ddc`;
  RS014 with CR240 (C7, the panorama, `b7b436ba`) and CR241 (C9, the learning, `665061c1`); 13 new tests; the Journey's
  extraction prompts pinned by SHA-256 before the change and unchanged after; Core `npm test` 4,136 tests, 4,132 passing,
  3 skipped, 1 failing (`ts/test/runtime/diagnose.test.ts:320`, the one known failure). Beyond the appendix, the Core
  also gave the task prompt the same list, and made the duplicate check `journey IS ?`. Not merged, not pushed.
- **TS-2 (`fef88a29`):** dev pin on `665061c1`, tarball packed from the Core's worktree of the branch, SHA-256
  `0224261a...16d2`, `mirror_host_pin.mjs verify` READY, runtime materialized (`mirror-mind@0.45.0-next.1 from 665061c1`).
  `tsc` clean; vitest 514 files, 4,557 passed, 11 skipped; `vite build` green; cargo 771 passed, 24 ignored;
  16 real-host tests passed.
- **TS-4 and the wiring of US-2 (`f99a76d3`), TS-3 (`ea2ffb6f`, `6f8dae50`), the manual (`2cfc3b4f`):** tests written and
  seen failing first where new behavior (the persona target and label); the pinning tests of the Journey side already
  existed (`journeyMemory.test.ts`, `learning_params`) and stayed green; two fences added.
- **Real host (`f585f686`):** `real_host_finds_work_in_a_persona_conversation_and_asks_for_a_key` passes on the dev pin
  and fails on the previous Core (`ed5aaf5b`) with `learned`, so it proves the difference.
- **Rehearsal home** `~/Mirror Homes/cv015-personas-p2`: `vida-empreendedora` (active, Starting), `maestro` and
  `o-espelho` under it (the second with no Status line), `livro-pausado` (paused), each read back with the Core's
  `journey` command; the production `front-door.log` unchanged. The dev app's binding was switched to this home; the
  previous one is kept as `runtime-home.v2.json.before-cv015-ds003`.
- **Not seen by the agent:** the app running, the panorama in an answer, a learning run. Those are the Navigator's steps.

**The Navigator's result, 2026-12-22.** Steps 1 to 4 passed in the dev app, with the panorama read from the Strategist's
Pi transcript (full on the first turn, absent on the unchanged second, revised on the third, none in the Maestro Journey's).
Step 2 passed with a reservation: the Strategist neither said the subject belongs to no Journey nor asked where it belongs;
it named Personal Growth as the nearest and left the decision to the person. Step 5 was observed up to the learning run
itself: the pass selected the Strategist's and the Maestro's conversations after the Core's 30 idle minutes and called the
extractor, which answered nothing for messages that held nothing to keep. **Steps 6 to 8 were not observed**: no memory
was created, so the Memory view's persona name, the way back to the persona's place, the filing under a Journey from the
panorama, the absence of a memory in a wrong Journey and the unchanged Journey memory were seen only in the tests (the
panel, the target and the label on fakes; the learning pass's selection on the real host). The Navigator, not waiting
another half hour, accepted the story as validated **with the reservation that the real creation of a memory from a
persona's conversation is still to be observed**, which they will do in production after the Core's release and the
official pin. The corrected step 5 stays in this guide for that observation: a decision with its reason and a personal
commitment said to a persona, then half an hour of quiet.

Closed `done` on 2026-12-22 on the Navigator's word. The app branch was merged as `fa0a3f19` and the Core's `rs014-the-territory`
as `61d44307`. On the merged results: app `tsc` clean, vitest 514 files and 4,557 passed (11 skipped), `vite build` green, cargo
772 passed (25 ignored), 17 real-host tests passed on the runtime materialized at `665061c1`; Core `typecheck` clean, lint with its
old warning, `git diff --check` clean, `npm test` 4,136 tests, 4,132 passed, 3 skipped, 1 failed (`diagnose.test.ts:320`, the known one).

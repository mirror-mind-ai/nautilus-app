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
| 5 | Leaves the app open with both conversations quiet for 30 minutes, then until Settings shows a learning run after that | Settings shows the run with memories learned | No run, or the run fails |
| 6 | Opens Maestro's Memory view | A memory from the Strategist's conversation is there, tagged Strategist; Open the conversation opens the Strategist's place on its Conversation view | No such memory, or the link opens nothing or a Journey |
| 7 | Looks for the trip in the Journeys' Memory views | It is in none of them; the agent shows, from the rehearsal home read only, that its memory has no Journey and the Strategist as persona | It was filed under a Journey |
| 8 | Opens a memory of the Maestro conversation in the same view | It shows the routed persona's name (or none) and opens the Maestro conversation, as before | It opens the Strategist or nothing |

## Evidence

Recorded here as each story lands: baselines, counts, commits, the real-host output, and the
Navigator's result for each step.

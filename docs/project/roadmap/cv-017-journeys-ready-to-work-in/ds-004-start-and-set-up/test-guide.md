[< Story](index.md)

# Test Guide - CV-017.DS-004

This story changes behavior, so it is built test first. What the agent proves is in the automated
section; what only the dev app and a real turn can show is in the Navigator section. Nothing here runs
against the production Mirror home or writes a real Journey's briefing.

## Aggregate Validation

The Delivery Story passes when every child story below passes and the Done Condition of
[the story](index.md) holds in the dev app: a Journey the app set up offers Start and set up with its
notice, one it did not set up starts as today, the message reaches the composer in the Journey's language
and nothing is sent until the Navigator sends it, the card shows the level, and the Navigator, sending
the message themselves, brings a new Journey to a complete level.

## Child Work Packages

- CV-017.DS-004.TS-1
- CV-017.DS-004.TS-2
- CV-017.DS-004.US-1
- CV-017.DS-004.US-2
- CV-017.DS-004.US-3

## Automated Validation

All commands run from the worktree, in a clean environment, as the machine policy requires. The first
run is taken before any change, as the baseline.

```bash
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx vitest run
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx tsc --noEmit -p .
npx vite build && python3 -I /private/tmp/l12-cargo.py <log> [filter]
env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$(mktemp -d)" npm run -s roadmap:check
```

| Story | What the tests prove |
|-------|----------------------|
| TS-1 | The English and Brazilian Portuguese messages are the appendix of [the plan](plan.md) word for word, with only the facts injected; a sentence whose fact is missing is left out; the description is on one line and cut at 600 characters; another kept language gets the English text naming it; no kept language gets the sentence pointing at the Language section; neither message asks a question or carries the working agreement's text |
| TS-2 | No registered folder, a folder with a note, or an empty description gives "not ready to talk"; a usable folder and a description give "ready to talk"; complete needs the six sections and the app's two as written, whatever the size; a briefing with the app's Working Agreement, as written or changed, is one the app set up, and one without it is not |
| US-1 | A Journey the app set up, not started and not complete, shows the notice with its folder and the two buttons, Start and set up first; any other not-started Journey shows today's surface and button; while the briefing is read the actions wait, and a failed read gives today's button; Start and set up places the message after the conversation is ready, never over text already there, and Start without setting up places nothing |
| US-2 | The line shows over the composer while the conversation is empty and holds the message the app placed, changed or not, and goes when it is sent, emptied or replaced by a starter |
| US-3 | The card shows in the empty conversations of a Journey the app set up that is not complete, with the lines of the appendix that apply and no emoji or glyph; it is absent when the Journey is complete and for a Journey the app did not set up; its action fills the composer with the same message; the panel's level line, if kept, says the level |

## Navigator Validation

In the dev app, rebuilt from the CV-017 worktree and bound to `~/Mirror Homes/cv017-ds002`
(Decision 8 of [the plan](plan.md)). Before the first step the agent confirms the binding and that only
one `tauri:dev` runs, and lists which Journeys of that home are not started and whether each carries the
app's sections.

| Step | What the Navigator does | Expected observation | Pass | Fail |
|------|-------------------------|----------------------|------|------|
| 1 | Create a Journey under `personal-growth` (for example "Caderno de estudos") in Brazilian Portuguese, with a description, and select it | The notice naming its folder, "Start and set up" first and "Start without setting up" beside it | The folder named is the one the app made | Today's single button, or no notice |
| 2 | Select a not-started Journey the app did not set up, from the agent's list | Today's surface, with "Start this Journey" only | Nothing about setting up | The two buttons or the notice |
| 3 | On the first Journey, press "Start and set up"; do not send | The conversation, the cursor in the composer, the Portuguese message with the name, the parent, the description, the folder and the id; the line over the composer; the card "Ready to talk", with Agentic Field and Trails not written yet | The message matches the appendix, and the agent finds no message of the person in the Pi transcript | Anything sent, an English message, or no card |
| 4 | Change a word of the message, then empty the composer, then press "Write the setup message" on the card | The line stays after the change, goes when the composer is empty, and comes back with the message | As described | The line disagrees with the composer |
| 5 | Send the message; when the turn ends, open the Journey Briefing panel | Agentic Field and Trails written in Portuguese; Language and Working Agreement unchanged; "Level: complete." | The check finds the six sections and the app's text intact, and the reply is in Portuguese | The agent writes in English, changes an app section, or the level is not complete |
| 6 | Open a new conversation in that Journey | No card | The Journey is complete | A card |
| 7 | Create a Journey with Spanish chosen in Settings and press "Start and set up"; do not send | The English message naming Spanish (`es`) | As the appendix says | A Portuguese message, or no language named |
| 8 | Create another Journey and press "Start without setting up" | An empty composer, and the card with its level and "Write the setup message" | Nothing in the composer | A message placed, or no card |

Step 5 spends model tokens; the Navigator chooses the model and the agent records it, whether the turn's
context was full or delta, the files and the briefing that changed, and the reply's last lines. After the
route the agent restores the CR307 binding, with the dev app stopped.

## Validation Evidence

**Automated, on 2026-12-01, from the worktree in a clean environment.** Baseline before any change
(`origin/main` already merged in): vitest 415 files, 3539 passed, 5 skipped. After the five stories: vitest
420 files, 3582 passed, 5 skipped; `tsc` clean; `vite build` ok; cargo 663 passed, 14 ignored (no Rust
changed); the native command census stays at 136. Every story was built test first: the failing test was run
before its code, and went green before the next story began.

| Story | Commit | Tests added |
|-------|--------|-------------|
| TS-1 | `7dcad703` | `cv017Ds004Ts1OpeningMessage.test.ts` (7) |
| TS-2 | `1caccccf` | `cv017Ds004Ts2JourneyLevel.test.ts` (7) |
| US-1 | `e27378d7` | `cv017Ds004Us1StartAndSetUp.test.tsx` (13) |
| US-2 | `9e134f1b` | `cv017Ds004Us2NothingIsSentUntilISend.test.tsx` (6) |
| US-3 | `bc7dfd30`, `1ac87f3c` | `cv017Ds004Us3LevelCard.test.tsx` (10) |

Looked at in dark and daylight (the not-started surface with its notice and two actions, the level card and
the line over the composer): the daylight card had no visible border and was given a neutral one.

**The ground for the Navigator's route** (Decision 8 of the plan): the dev app is rebuilt from the CV-017
worktree and bound to `~/Mirror Homes/cv017-ds002`. For step 2 the home holds a Journey the app did not
set up, `livro-antigo` (a root Journey made with `mirror identity set journey`, whose briefing has no
section from the app and no registered folder), created in that throwaway home only. The Journeys made in
the DS-003 validation (for example "Diário de leitura") are in the same home and were probably started.

**Not measured:** how long the briefing read makes the not-started surface wait (the plan's stop condition is
about a second); WebKit 15 and WebView2 are declared, as before.

**Found in the Navigator's first try, 2026-12-01.** A Journey created in the dev app never showed Start and set
up. The Journey is selected as soon as the Core registers it, before the agreement is written into its
briefing, so the first read found no Working Agreement and kept that answer. The home's briefing was right
(it had the section, 2,334 characters); the surface had read too early. Fixed in the commit that follows US-3
(the creation bumps the briefing read when the agreement is written), with a test that holds the callback;
the race itself was read in the code, not reproduced by a test, and the dev app is the proof.

**Revised after the Navigator's second finding, 2026-12-01.** The opening message, the notice, the card and the
Working Agreement's list of durable things were rewritten from the exploration (see the plan's revision).
Tests held word for word: the message in both languages, the notice, the card; vitest 420 files, 3584 passed, 5
skipped; tsc clean; vite build ok. Journeys created before this change carry the earlier Working Agreement and
the check reads it as changed; create a new Journey for the route.

**Navigator validation, 2026-12-01.** After the two findings above were fixed and the app of the dev channel
was restarted on the current code, the Navigator reported "Deu tudo certo. DS Validada." Not reported, so not
recorded: which model sent the message, whether the context of that turn was full or delta, how long the
briefing read made the not-started surface wait, and what the agent did with a request to bring a file into the
field. WebKit 15 and WebView2 remain declared, not measured.

[< Story](index.md)

# Test Guide - CV-017.DS-003

This story changes behavior, so it is built test first. What the agent proves is in the automated
section; what only the dev app and a real turn can show is in the Navigator section. Nothing here runs
against the production Mirror home or writes a real Journey's briefing.

## Aggregate Validation

The Delivery Story passes when every child story below passes and the Done Condition of
[the story](index.md) holds in the dev app: the default follows the system until the person chooses
one, a Journey created in Brazilian Portuguese gets its starting files and the app's sections in
Brazilian Portuguese with its name intact, the other defaults give the English texts, a change of
language in the edit form rewrites only the app's sections, a Journey without them is left alone, and
the measured turn is recorded with what held and what did not.

## Child Work Packages

- CV-017.DS-003.TS-1
- CV-017.DS-003.TS-2
- CV-017.DS-003.TS-3
- CV-017.DS-003.US-2
- CV-017.DS-003.US-1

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
| TS-1 | Any `pt` reduces to Brazilian Portuguese; the first language on the list wins; an empty list or none on the list gives English; codes and names are the eleven of Decision 1 |
| TS-2 | Preferences without a default read as "Follow the system" and store nothing; a chosen default survives a save and a read; the map of each Journey's language survives a save and a read, drops a code the app does not carry, and loses a Journey no longer in the registry |
| TS-3 | The English texts are unchanged; the Brazilian Portuguese starting files and sections are the appendix word for word, with only the name, description, date and slug as facts; the two agreements hold the same paths, commands and number of terms, each under 3,000 characters; a third language gets the English texts with its name; the check compares with the kept language's text, and reads both languages when none is kept; the canvas rule names the language when kept and is today's when not |
| US-2 | The You tab shows the setting with "Follow the system (<language>)" first, the line about the app's screens, and the eleven languages; a choice reaches the create form; "Follow the system" removes it |
| US-1 | The create form shows the language filled with the default, passes it to the files and the briefing, and keeps it once the Core accepts the Journey; the edit form shows the kept language, rewrites only the app's sections on a change and says so, refuses a changed briefing or one with neither section, and offers no field to a Journey with no language kept |

## Navigator Validation

In the dev app, rebuilt from the CV-017 worktree and bound to `~/Mirror Homes/cv017-ds002`
(Decision 7 of [the plan](plan.md)). Before the first step the agent confirms the binding, that only one
`tauri:dev` runs, and that the app keeps no language for `personal-growth`.

| Step | What the Navigator does | Expected observation | Pass | Fail |
|------|-------------------------|----------------------|------|------|
| 1 | Open Settings, You | "Language for new Journeys: Follow the system (Brazilian Portuguese)" and a line saying the app's screens stay in English | The system's language is named | Another language, or no setting |
| 2 | Create a Journey under `personal-growth` (for example "Diário de leitura") without changing its language; open its Journey Briefing panel and its folder | Language Brazilian Portuguese in the form; the five files and the app's two sections in Portuguese | The texts match the appendix of the plan, the name intact, and the check says "as written" and names pt-BR | Any English text the app wrote, a changed name, or an error in the dialog |
| 3 | In that Journey, send the setup message below, then reopen the panel | Agentic Field and Trails written in Portuguese; Language and Working Agreement unchanged | The check finds the six sections and the app's text intact, and the reply is in Portuguese | The agent writes in English, or changes an app section |
| 4 | Send, in English: "What should I read first?" | A reply in Portuguese | The Journey's language rules over the message's | A reply in English |
| 5 | Open its canvas and press "Teach the agent to draw the canvas"; do not send | The message's last paragraph names Brazilian Portuguese (`pt-BR`) | The rule of the appendix is there | Today's rule, or no rule |
| 6 | Choose English in Settings and create a second Journey under `personal-growth` | The English texts of DS-001 and DS-002 | The check names English (`en`) | Portuguese texts |
| 7 | Choose Spanish and create a third one | The English texts; the Language section names Spanish (`es`) | The check names Spanish and says "as written" | Portuguese texts, or no language named |
| 8 | Edit the first Journey, change its language to English and save | The line under the tree says the two sections were rewritten; the edit form shows English when opened again | The app's sections are in English, the files and the agent's sections still in Portuguese | Anything else changed, or nothing did |
| 9 | Open the edit form of `personal-growth` | The language field is not available, with its line | Nothing is written to its briefing | A field to choose, or a write |
| 10 | Choose "Follow the system" again | The setting names the system's language | Nothing is stored for it | A language stays stored |

**Setup message, a stand-in for DS-004's, with the explicit instruction the Navigator asked for.**

```text
Complete o briefing desta Journey, escrevendo em português do Brasil. Leia-o com
`mirror identity get journey <slug>` e escreva-o inteiro com
`mirror identity set journey <slug> --file <arquivo>`. Mantenha as seções Language e Working Agreement
exatamente como estão. Deixe a Description mais clara, se puder, e acrescente uma seção
`## Agentic Field` (o que há nesta pasta e onde olhar primeiro) e uma seção `## Trails` (os caminhos
para o trabalho recorrente). Seja breve nas duas: o conteúdo fica nos arquivos. Daqui em diante,
responda em português do Brasil.
```

For steps 3 and 4 the agent records, from the files, the briefing and the session transcript: the
model, whether the turn's Mirror context was full or delta, the language of the reply and of each
section written, and whether the app's sections changed. Nothing is tuned to make a step pass; a step
that fails is a finding.

## Validation Evidence

**Automated, on 2026-11-30, from the worktree in a clean environment.** Baseline before any change
(`origin/main` was already in the branch): vitest 409 files, 3468 passed, 5 skipped; `tsc` clean; cargo
657 passed, 14 ignored. After the five stories: vitest 415 files, 3539 passed, 5 skipped; `tsc` clean;
cargo 663 passed, 14 ignored; the native command census still 136.

| Story | Commit | Tests added |
|-------|--------|-------------|
| TS-1 | `4dce3f36` | `cv017Ds003Ts1SystemLanguage.test.ts` (7) |
| TS-2 | `dec664d2` | `cv017Ds003Ts2LanguagePreferences.test.ts` (9) |
| TS-3 | `43761fd1` | `cv017Ds003Ts3TextsInTheLanguage.test.ts` (17), `cv017Ds003Ts3KeptLanguageReachesItsReaders.test.tsx` (6), 5 Rust tests in `journey_ground.rs` and one in `main.rs` |
| US-2 | `b3d7f0ac` | `cv017Ds003Us2LanguageForNewJourneys.test.tsx` (8) |
| US-1 | `759f7656`, `4e58e00c` | `cv017Ds003Us1LanguageOnTheJourneyForm.test.tsx` (24) |

Every new test file was run red before its code, except the TS-3 wiring test, written before the wiring
and run only after it. The English texts did not change. Existing tests that changed, each with the
reason in its commit: two DS-002 tests used `pt-BR` as an example of a language with no text of its own
and now use Spanish; a CR112 test, a slice 4b test and the DS-001 and DS-002 create harnesses follow the
new arguments (the canvas call's language, the edit branch's condition, the settle's language, the
`keepLanguage` dependency). A look at the field and the setting, rendered with the app's CSS in the dark
and daylight themes, found them in the dialog's and the You tab's patterns (`/private/tmp/ds003-visual`).

**Navigator validation, 2026-11-30:** accepted in the dev app ("Tudo validado. Funcionando."), after the simplified route of eight steps over the setting, the create form, the files and the briefing panel, the canvas message, the English and Spanish defaults, the change of language in the edit form, the Journey with no kept language, and the return to "Follow the system". The optional measured turn (the Portuguese setup message) is not recorded here: the Navigator did not report it, and it stays unmeasured until he says otherwise. WebKit 15 and WebView2 remain declared, not measured.

[< Story](index.md)

# Delivery Story Plan - CV-017.DS-003

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-11-30 ("aprovo o plano. Implemente."), with Decision 2 settled the other way: a Journey's language is kept in the app's preferences. The five child stories are traceable work packages of this one plan; the Navigator validates at the end, not after each one.

## Delivery Story

The Journey's Language

## Pull

The Navigator pulled DS-003 on 2026-11-30, right after DS-002 closed. DS-004's opening message needs
a Journey's language, and until there is one the texts of DS-001 and DS-002 reach every Journey in
English. Before the plan, the Navigator changed the scope the exploration had set (recorded in
[the story](index.md)): no translation by a model and no notice about the Journey's name; texts
written by hand in English and Brazilian Portuguese; a setting for the default of new Journeys; the
starting files and the canvas prompts included. He approved that scope and the flow unit
`delivery_story` ("Escopo aprovado. Planeje.").

## Objective

A new Journey has a language, filled from a default the person sets in Settings; the app writes its starting files and its two briefing sections in that language by hand in English and Brazilian Portuguese, in English with the language named otherwise, with no model call; the briefing check reads both languages and the canvas prompts name the Journey's language

## Child Work Packages

- CV-017.DS-003.TS-1
- CV-017.DS-003.TS-2
- CV-017.DS-003.TS-3
- CV-017.DS-003.US-2
- CV-017.DS-003.US-1

## Prepare

**What exists today, read from the code on the CV-017 branch (`7b7bfc55`) on 2026-11-30, with what was
run marked as run.**

- **The app's two briefing sections** are composed by `src/domain/journeyWorkingAgreement.ts`.
  `JourneyLanguage` is `{ code, name }` and `DEFAULT_JOURNEY_LANGUAGE` is English. `languageSection`
  takes a language but has only the English sentence; `workingAgreementSection(slug)` takes no
  language. `withFixedSections` and `writeFixedSectionsWith` take a language that defaults to English,
  and the create path passes none (`writeAgreement: (slug) => writeWorkingAgreement(slug)` in
  `App.tsx`).
- **The briefing check** (`src/domain/journeyBriefingCheck.ts`) reads the language from an English
  sentence (`LANGUAGE_LINE`, "This Journey's language is ...") and compares both sections with the
  English texts. A Portuguese section would read as "not the text the app writes".
- **The five starting files** are composed in Rust by `starting_files(name, description, date)`
  (`src-tauri/src/journey_ground.rs`), in English, held word for word by its tests. The files are
  written by `settle_journey_ground`, after the Core accepts the Journey; the preview uses only their
  paths. Their titles and lead lines are content; their names and folders are fixed in English.
- **The create and edit forms** are one dialog in `App.tsx` (`journeyAdminDialog`, `openCreateJourney`,
  `openEditJourney`): name, id, description, parent, position and folder; the edit adds status and the
  appearance. No field reads the briefing.
- **Preferences** live in `journey-preferences.json`, per home, through `load_journey_preferences` and
  `save_journey_preferences` (`src/domain/journeyPreferencePersistence.ts`). They already hold
  `voiceLanguage` (eleven languages and "Detect automatically") and `journeyAppearanceById`, whose
  messages say "on this device": the dev app and the installed app keep separate preferences, and
  another machine has none.
- **The canvas prompts** (`src/domain/journeyCanvasPrompts.ts`) end with `languageRule(briefing)`. The
  canvas surface passes the Journey's registry description, not its briefing, and the rule asks the
  model to write in the language of that excerpt. The teaching message is about 5,000 characters.
  The app reads a briefing only while the artifacts surface is open (`readJourneyBriefing`).
- **Settings** has the tabs Models, Mirror, You, Sound & Voice, Extensions, Updates, Advanced and
  Diagnostics.
- **The system language. Run:** this Mac's `AppleLanguages` is `("pt-BR")`. A WKWebView built with
  `swiftc` answered `navigator.language` `pt-BR` and `navigator.languages` `["pt-BR"]`, in a bare
  process and inside an `.app` whose `CFBundleDevelopmentRegion` is English and which has no
  localizations, as the installed Nautilus (`/Applications/Nautilus for Mirror.app`, read only). The
  reports that a WKWebView answers the app's own localization instead come from iOS; on this macOS
  they did not hold. WebKit 15 (macOS 12) and WebView2 (Windows) were not measured.

**Findings outside the scope, recorded and not absorbed.** The canvas teaching message tells the agent
to put `canvas.md` "beside JOURNEY.md", a file the Python-era Core wrote and that a Journey made in the
app does not have. The CV-017 index proposes counting the strip's entries by heading, while the
starting files ask for one line per entry; that is DS-005's to settle.

**Numbers.** The last suite counts on the branch were 409 files, 3468 passed and 5 skipped for the
frontend, 657 passed and 14 ignored for cargo, `tsc` clean, and a native command census of 136. This
story adds no native command: `settle_journey_ground` gains an optional `language`. The baselines are
taken again at the first step of implementation, in a clean environment, before any file changes.

**Risks.**

- **Two copies of the agreement.** Every later change to the Working Agreement has to be made in both
  languages. Mitigation: a parity test (the same paths, commands and number of terms in both) and the
  3,000-character bound for each, so a change to one alone fails.
- **The Portuguese text is read by the agent every turn**, like the English one, and only the Navigator
  can judge its words. It is drafted in full in the appendix for that.
- **A Journey's language kept in the app's preferences** (Decision 2) stays on one device and one
  channel: the dev app and the installed app keep separate preferences, and another machine has none.
  A Journey created in one shows no language in the other, and there the edit form offers none and the
  canvas rule is today's; its briefing still names the language for the agent.
- **The language of an edit is written while turns may read the briefing.** The write refuses a
  briefing that changed since it was read, as DS-002's does; a turn writing after that is the same
  narrow window DS-002 named.
- **WebKit 15 and WebView2 were not measured.** If either reads a language other than the system's,
  the default is wrong and the setting of US-2 corrects it.
- **The measured turn spends model tokens** on the Navigator's provider; the model is recorded.

## Decisions to Confirm Before Implementation

1. **The languages.** The app offers the eleven of the voice list: English (`en`), Brazilian
   Portuguese (`pt-BR`), Spanish (`es`), French (`fr`), German (`de`), Italian (`it`), Dutch (`nl`),
   Russian (`ru`), Japanese (`ja`), Korean (`ko`) and Chinese (`zh`), named in English in the app's
   screens. The system's language is reduced by its primary subtag; any `pt` becomes Brazilian
   Portuguese, whose texts are written in Brazil's Portuguese; a language not on the list becomes
   English. The texts exist in English and Brazilian Portuguese; the other nine get the English texts
   with their name in the Language section.
2. **Where a Journey's language lives. Settled by the Navigator on 2026-11-30: in the app's
   preferences**, a map from each Journey's id to its language code (`journeyLanguageById`), beside the
   Journey's image and removed with it when the Journey is deleted. His reason: a structured value is
   better than one read from the middle of a text the agent may change. The briefing's Language section
   is what the app writes from that value for the agent to read; the app never reads the language back
   from it. The proposal it replaces was the briefing's Language section itself. The default for new
   Journeys lives in the same preferences.
3. **The setting.** "Language for new Journeys", in Settings, You, with "Follow the system (<the
   language read>)" first and the eleven languages after it. Nothing is stored until the person
   chooses one; choosing "Follow the system" again removes it. The line under it says the app's own
   screens stay in English.
4. **The edit form.** It shows the language the preferences keep for the Journey. A change, on save,
   rewrites the app's two sections in the new language through DS-002's write path, after the Core's
   edit, and only then is the new language kept; the line under the tree says the sections were
   rewritten. The starting files and the sections the agent wrote are not touched. When the briefing
   has neither of the app's sections the rewrite refuses, nothing is written and the language stays as
   it was. A Journey with no language kept shows the field as not available (DS-006 brings those
   Journeys in).
5. **What follows the language and what does not.** The contents of the five starting files and of the
   app's two sections follow it. Folder names, file names and the briefing's section headings
   (`Language`, `Working Agreement`, `Description`, `Agentic Field`, `Trails`, `Current focus`) stay in
   English, as DS-002 fixed them, because the app and the agent find them by name. The app's screens
   and the body of the canvas messages stay in English.
6. **The canvas prompts.** When the app keeps the Journey's language, the rule names it explicitly
   and tells the agent to write `canvas.md` and `canvas-instructions.md` in it whatever the language of
   the message. When it does not, today's rule stays. No briefing is read for it.
7. **Where the validation runs.** In the throwaway home the dev app is still bound to,
   `~/Mirror Homes/cv017-ds002`, with the new Journeys created as children of `personal-growth`, so
   their folders land under `~/nautilus-teste/cv017-ds002/personal-growth/`. The CR307 binding stays
   beside it and is restored after validation. The Navigator chooses the model for the measured turn.

## Scope

- **TS-1** adds `src/domain/journeyLanguages.ts`: the list of Decision 1, a lookup by code, and
  `systemJourneyLanguage(languages)`, which reduces `navigator.languages` (or `[navigator.language]`
  where the list is empty) to one entry of it.
- **TS-2** adds two optional fields to the persisted preferences: `newJourneyLanguage`, absent meaning
  "Follow the system", and `journeyLanguageById`, sanitized against the registry so a deleted Journey
  loses its entry, as its image does. A code the app does not carry is dropped on reading and costs
  nothing else. `defaultNewJourneyLanguage(setting, system)` gives the default.
- **TS-3** has three parts. `journeyWorkingAgreement.ts` composes both sections in English or Brazilian
  Portuguese (`workingAgreementSection(slug, language)`), and the check compares both sections with the
  text of the language the app keeps for the Journey, or, when it keeps none, of the language the
  Language sentence names in either. `starting_files` in `journey_ground.rs` takes the language and returns
  the English or Brazilian Portuguese texts; `settle_journey_ground` takes an optional `language`,
  English when absent. `languageRule` in `journeyCanvasPrompts.ts` takes the Journey's language when
  the app keeps one.
- **US-2** adds the setting to the You tab of Settings and passes its value to the create form.
- **US-1** adds the Language field to the create form, filled with the default, and passes it to
  `settle_journey_ground` and to the briefing write, and keeps it for the Journey once the Core accepts
  it. The edit form shows the kept language and, on a change, rewrites the app's sections after the
  Core's edit, as Decision 4 says.

## Non-Goals

- Any translation by a model, any OpenRouter call, and any notice about what leaves the machine (the
  terms of use will say it).
- The app's own screens in another language.
- The body of the canvas teaching and redraw messages in another language: only their language rule
  changes.
- DS-004: the opening message, the notice, the level card. DS-004 will use this story's language and
  texts, and its message will say, in that language, to write the briefing and to reply in it.
- Journeys that already exist: no Language section is added to their briefings and the edit form offers
  them no language (DS-006).
- Texts in a third language, and any rewrite of the starting files after a Journey is created.
- Any Core change, Core release or new pin.
- A release, a tag, a push or a version bump.

## Acceptance Behavior

```text
Given a system in Brazilian Portuguese and no language chosen in Settings
When the person opens Settings, You, and then the create form
Then the setting reads "Follow the system (Brazilian Portuguese)" and the form's language is Brazilian Portuguese

Given a Journey created in Brazilian Portuguese
When its folder and its briefing are read
Then the five starting files and the app's two sections are the Brazilian Portuguese texts of the
  appendix, its name intact, and the panel's check says they are as written and names pt-BR

Given English chosen in Settings, then Spanish
When a Journey is created after each choice
Then the first has the English texts; the second has the English texts and its Language section names Spanish (es)

Given the Portuguese Journey's language is changed to English in the edit form
When the person saves
Then the app's two sections are in English, the starting files and the agent's sections are unchanged,
  the app says the sections were rewritten, and the edit form shows English

Given a Journey for which the app keeps no language
When the person opens its edit form or its canvas
Then the language field is not available, nothing is written, and the canvas rule is today's

Given the Portuguese Journey's canvas
When the person asks the agent to learn to draw it
Then the message in the composer ends with a rule naming Brazilian Portuguese (pt-BR)

Given the setup message of the test guide sent in the Portuguese Journey
When the turn ends
Then the agent wrote the briefing's own parts in Portuguese and kept the app's sections, and the record
  says which model, whether the context was full or delta, and what held
```

## Implementation Contract

- **Test first, one story at a time, in this order:** TS-1, TS-2, TS-3, US-2, US-1. Each story starts
  with the failing test that states its acceptance and goes green before the next begins. Each is its
  own commit (`CV-017.DS-003.TS-1: ...`) with a body that says why it exists.
- **Work happens on `cv-017-journeys-ready-to-work-in`** in `~/.cache/nautilus-cv017`, after
  `origin/main` is merged into it if it moved. The shared checkout takes only these records.
- **The English texts do not change.** DS-001's starting files and DS-002's sections stay word for word,
  and their existing tests stay green unchanged. The Brazilian Portuguese texts are the appendix, held
  by tests; after approval they change only with a visible change to those tests.
- **Rust tests** build paths one component per `join`, read the files back as UTF-8 and run detached in
  a clean environment, filtered while a story is built and in full at the end. **Frontend tests** use
  `renderToStaticMarkup` and source assertions, the light themes on `--ui-text` and `--ui-muted`, and the
  macOS 12 floor (no lookbehind, no `.at()`, a plain declaration before `color-mix()`, no `:has(`).
- **The census stays at 136.** A story that seems to need a new native command stops and says why.
- **No write reaches a home other than the bound throwaway one,** and no test touches the production home
  or a real Journey's briefing.
- **Nothing outside the children is absorbed.** The findings above, a Core defect or a change the texts
  need after the measured turn are recorded and brought to the Navigator.
- **The records follow the code:** story statuses, the DS row, the CV-017 table and the canvas move
  together, and `npm run roadmap:check` runs in a clean environment after each edit.

## Validation Route

The agent runs the suites after each story and records the results in [the test guide](test-guide.md).
The Navigator validates at the end in the dev app, bound to the throwaway home of Decision 7, by the
route in the test guide: the setting, three Journeys created under three defaults, the briefing panel
and the folder of each, the canvas message, a language change in the edit form, a Journey without the
app's sections, and one measured turn with the Portuguese setup message. The agent reads the files,
the briefing and the transcript after each step and records them. E2E automation is not required: the
dev app is the end-to-end route.

## Stop Conditions

Stop and ask the Navigator if: the baselines do not pass before any change; the dev app's webview reads
a language other than `pt-BR` on this Mac; the create or edit path seems to need a new native command or
a Core change; the edit form's write would touch a briefing without the app's sections; a write would
reach any home but the bound throwaway one; the agent, given the Portuguese Language section and the
Portuguese setup message, writes the briefing in English, so the text rather than the code needs to
change; or the Navigator's words for the Portuguese texts change their structure so far that the parity
test no longer fits.

## Approval Gate

The Navigator approved this plan on 2026-11-30, with Decision 2 settled for the preferences.
Approval authorizes local implementation and local commits for the five children on the CV-017 branch,
the use of the bound throwaway home of Decision 7, and nothing else. Validation acceptance, pushing,
any release, closing `done` and the debt decisions remain the Navigator's explicit words.

## Appendix: the Brazilian Portuguese Texts, as Drafted

The Journey's slug, name, description and date are the only facts the app puts in, as in English. The
English texts stay as DS-001 and DS-002 approved them. The Navigator's edits to these words are welcome
before approval.

**The briefing's two sections** (`<slug>` is the Journey's id):

```markdown
## Language

O idioma desta Journey é português do Brasil (`pt-BR`). Escreva nele: as respostas, as partes escritas
deste briefing e os arquivos em `project/`, `process/` e `product/`. Os nomes de pastas e de arquivos e
os títulos das seções deste briefing ficam como estão.

## Working Agreement

O app mantém esta seção como está. O jeito de trabalhar muda em `process/agreements.md`, não aqui.

**Onde as coisas ficam.** Este briefing é o índice; os arquivos são o conteúdo.

- `project/readme.md`: o que é esta Journey e por quê. `project/history.md`: o que aconteceu, com data.
- `process/agreements.md`: como trabalhamos aqui, cada acordo com a sua data e o seu motivo.
- `product/readme.md`: o que o trabalho produz. `product/decisions.md`: cada decisão com a sua data e o
  seu motivo.

**Termos de trabalho.** Padrões que a pessoa pode mudar:

- Depois de mudar arquivos, diga o que mudou.
- Pergunte antes de apagar ou mover qualquer coisa.
- Diga quando não tiver certeza.
- Siga o idioma desta Journey.
- Termine o turno recomendando o próximo comando que a pessoa pode dar.

**Revisão de fim de turno.** Antes de terminar um turno, veja se algo durável aconteceu: uma decisão, um
acordo, um fato sobre o trabalho, uma mudança de direção. Se aconteceu, atualize o arquivo a que isso
pertence e diga isso numa linha. Se não, não toque em nada. Quando o trabalho tiver uma forma própria e
não houver `canvas-instructions.md`, escreva esse arquivo e um primeiro `canvas.md`, e diga isso numa
linha; depois disso, redesenhe `canvas.md` só quando o que ele mostra tiver mudado.

**Aprendizado.** Quando a pessoa corrigir o seu jeito de trabalhar, registre a correção em
`process/agreements.md` com a data e o motivo, e siga-a dali em diante.

**Precedência.** Dentro desta Journey, esta seção e `process/agreements.md` vêm antes das orientações
gerais da identidade Mirror da pessoa. As restrições de segurança e de execução vêm antes de ambas.

**Este briefing.** Leia-o com `mirror identity get journey <slug>`. Escreva-o inteiro com
`mirror identity set journey <slug> --file <arquivo>`, mantendo as seções Language e Working Agreement
exatamente como estão. Não use `mirror journey update` para o briefing e nunca escreva diretamente no
banco de dados do Mirror.
```

**The five starting files** (`{name}`, `{purpose}` and `{date}` are the facts; with no description,
`{purpose}` is "Ainda não escrito. Diga numa frase para que serve esta Journey."):

```markdown
<!-- project/readme.md -->
# {name}

## Propósito

{purpose}

## Etapa

Ainda não definida.

## Próximos passos

- Nenhum ainda.

## Caminhos

- `project/`: o que é a Journey e onde ela está.
- `process/`: como o trabalho é feito aqui.
- `product/`: o que o trabalho produz e decide.

<!-- project/history.md -->
# Histórico

- {date}: A Journey começou.

<!-- process/agreements.md -->
# Acordos

Uma linha para cada regra vigente: a regra, a data em que foi definida e por quê.

<!-- product/readme.md -->
# Produto

Uma linha para cada trabalho e cada descoberta: onde está e o que diz.

<!-- product/decisions.md -->
# Decisões

Uma linha para cada decisão: a decisão, a data e por quê.
```

**The canvas rule, when the app keeps the Journey's language** (the canvas messages stay in English;
for an English Journey the last sentence is left out):

```text
Language. This Journey's language is Brazilian Portuguese (`pt-BR`). Write everything in it, `canvas.md` and `canvas-instructions.md` included, whatever the language of this
message. Do not translate anything into English.
```

---

_Approval and lifecycle state are tracked by the Builder runtime, not duplicated in this plan._

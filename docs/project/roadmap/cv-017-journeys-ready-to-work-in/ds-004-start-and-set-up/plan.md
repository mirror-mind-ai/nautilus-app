[< Story](index.md)

# Delivery Story Plan - CV-017.DS-004

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-01 ("Plano aprovado. Implemente."), as written, the two proposals of Decision 6 included. The five child stories are traceable work packages of this one plan; the Navigator validates at the end, not after each one.

## Delivery Story

Start and Set Up

## Pull

The Navigator closed DS-003 and pulled DS-004 in the same word, on 2026-12-01 ("feche a DS-003 e puxe a
próxima"). DS-004 is what the capability exists for: DS-001 made the ground, DS-002 the briefing and its
check, DS-003 the language and the texts, and none of them reaches a person until the not-started surface
offers to set the Journey up. The Navigator chose the flow unit `delivery_story` ("Vamos continuar como Delivery
Story. Planeje."). DS-002, DS-003 and DS-004 enter `main` together, once the Navigator validates this one.

## Objective

On a not-started Journey the app set up, Start and set up starts the conversation and fills the composer with a short opening message in the Journey's language, composed by the app from what it knows, after a notice says what will happen, and a line says nothing is sent until the person sends it; Start without setting up starts it empty; a compact card in the empty conversation shows the Journey's level, ready to talk or complete, until the briefing passes the check

## Child Work Packages

- CV-017.DS-004.TS-1
- CV-017.DS-004.TS-2
- CV-017.DS-004.US-1
- CV-017.DS-004.US-2
- CV-017.DS-004.US-3

## Prepare

**What exists today, read from the code on the CV-017 branch (`4e58e00c`, which already holds
`origin/main`) on 2026-12-01.**

- **The not-started surface** is `src/app/JourneyThreadState.tsx`. For a Journey without a dedicated
  conversation (`journeyThreadState.kind === "absent"`) it says "This Journey has not started in
  Nautilus" and offers one button, "Start this Journey" (CR107), with the reason when starting is not
  available. `startSelectedJourney` in `App.tsx` provisions the dedicated pair
  (`provisionNautilusJourneyThread`) and opens an empty conversation; no model is invoked.
- **The route into the composer** already exists: `setJourneyComposerDraft` writes a draft for the
  selected conversation, and `composeCanvasRequest` (CR112) writes it, shows the conversation and
  places the cursor there. The composer is mounted only once the Journey's thread is ready.
- **The empty conversation** shows `JourneyArrivalSurface` for the Journey's own conversation (four
  starters and "Nothing is sent until you decide") and `EmptyDesktopConversation` for a new one.
- **The briefing** is read by `read_journey_briefing` (CR263) through the host bridge, under the
  native commands' serialization lock, and today only while the Journey Briefing panel is open.
  `checkBriefing(content, id, kept)` (DS-002.TS-3, DS-003.TS-3) gives the six sections, whether the
  app's two are as written, and the size.
- **A new Journey's briefing.** The embedded Core (0.44.2, `newJourneyContent`) writes the title,
  `**Status:** active`, `**Stage:** Starting`, `## Description` and `## Current focus` ("Clarify the next
  concrete movement."). DS-002 puts `## Language` and `## Working Agreement` before Current focus. What
  is left for the agent is `## Agentic Field` and `## Trails`.
- **The folder.** `preview_journey_workspace` is read on every selection (RS028 group B). It carries a
  note only when a registered folder cannot be used; a Journey with no registered folder has no note and
  works in `~/Mirror Journeys/<id>`.
- **The language.** DS-003 keeps a Journey's language in the app's preferences (`journeyLanguageById`),
  per device and channel, and has the app's texts in English and Brazilian Portuguese
  (`appTextLanguage`).
- **The parent chain** is `journeyBreadcrumb(registry, id)`, the names from the root to the Journey.
- **Measured in DS-002.TS-4** (2026-11-30, `claude-haiku-5-5`): a stand-in setup message made the agent
  read the briefing, write it whole with `mirror identity set`, keep the app's sections byte for byte
  and add Agentic Field and Trails. The replies did not always end by recommending a next command.

**What this means for the plan.** Nothing here needs a new native command or a Core change: the reads
are `read_journey_briefing` and `preview_journey_workspace`, and the composer route is CR112's. The
census stays at 136. One cost is new: the briefing is read on the not-started surface and in the empty
conversation, not only in the panel, and that read waits behind any native command in progress. It is
measured in the dev app.

**Risks, named before the build.**

- **Every Journey the person already has would look unfinished.** None of them carries the app's
  sections, so none can be "complete". If the card and the action followed the level alone, every old
  Journey would offer to be set up and show a card in every empty conversation. Decision 1 limits both
  to Journeys the app set up; DS-006 brings the others in.
- **Sending the message ends the empty conversation**, so the card is gone before the agent writes the
  briefing, and "complete" would be seen nowhere. Decision 6 proposes the level as one line in the
  Journey Briefing panel, and the card in a new empty conversation.
- **The message must say what the two sections are for.** The working agreement says how to write the
  briefing but not what Agentic Field and Trails hold; the stand-in that worked said it. With that, the
  message is about eighty words of its own, not sixty.
- **The validation spends model tokens**: the Done Condition asks the Navigator to send the message
  themselves and reach a complete level.

## Decisions to Confirm Before Implementation

1. **Which Journeys are offered Start and set up.** A Journey the app set up: its briefing carries the
   app's `## Working Agreement` section, as written or changed. Such a Journey, not started and not
   complete, gets Start and set up as the main action and Start without setting up beside it. Every
   other not-started Journey keeps today's single "Start this Journey", unchanged. While the briefing
   is being read the actions wait; if the read fails, today's single action is offered, so a failed read
   never keeps a Journey from starting. The rule reads Mirror, so it holds on every device.
2. **What "complete" holds** (the question CV-017 left for this plan). **Ready to talk:** the Journey has
   a registered folder and its turn can use it (no note on the preview), and its description is not
   empty. **Complete:** ready to talk, and the check finds all six sections with the app's two as
   written. The icon and the canvas are invitations and hold nothing back; the size nudge does not
   count.
3. **The opening message** (TS-1). Composed by the app with no model, from the facts it knows: the
   name, the parent chain, the description (on one line, cut at 600 characters), the folder the turn will
   run in, and the Journey's id. Written by hand in English and Brazilian Portuguese, as drafted in the
   appendix. A Journey whose kept language is another one gets the English text naming that language. A
   Journey with no language kept on this device gets the English text telling the agent to write in the
   language its Language section names: the app does not read the language back from the briefing
   (DS-003, Decision 2). The message asks no questions and carries none of the fixed text; it says
   explicitly, in the Journey's language, to write the briefing and to reply in that language from then
   on. A sentence whose fact is missing is left out.
4. **The surface and the notice** (US-1). Above the two buttons a notice is always visible: Start and set
   up opens the conversation with a message in the composer, written for the person to read, change and
   send, and once sent the agent will create and edit files in the Journey's folder, named. No dialog
   and no extra click. After Start and set up the app shows the conversation with the cursor in the
   composer, as the canvas gesture does. The message never replaces text already in the composer.
5. **The line over the composer** (US-2): "Nautilus wrote this message for you. Change it as you like:
   nothing is sent until you send it." It shows while the conversation is empty and the composer holds
   the message the app placed, changed or not; it goes when the message is sent, when the composer is
   emptied or when a starter replaces the text. It is not kept across a restart.
6. **The level card** (US-3). In the empty conversation of a Journey the app set up that is not complete,
   the Journey's own and a new one: the level, the folder, the description, the sections not written yet,
   and one line saying an image and a canvas are possible and never required. Text only, no emoji or
   glyph, because their rendering on WebKit 15 and WebView2 is not measured. **Two proposals beyond the
   story's words, for the Navigator to keep or remove:** the card offers "Write the setup message", which
   fills the composer with the same message, so a Journey started without setting up can still be set up;
   and the Journey Briefing panel says the level in one line, which is where "complete" is seen after the
   setup turn.
7. **The app's own words stay in English.** The notice, the buttons, the line and the card are app
   screens, which DS-003 kept in English; only the message follows the Journey's language.
8. **Where the validation runs.** In the throwaway home the dev app is bound to,
   `~/Mirror Homes/cv017-ds002`, with new Journeys created under `personal-growth`, so their folders land
   under `~/nautilus-teste/cv017-ds002/personal-growth/`. The CR307 binding stays beside it and is
   restored after validation. The Navigator chooses the model for the turn that sends the message.

## Scope

- **TS-1** adds `src/domain/journeyOpeningMessage.ts`: `openingMessage(facts, language)` composes the
  message of Decision 3 in English or Brazilian Portuguese, with the variants for another kept language
  and for none.
- **TS-2** adds `src/domain/journeyLevel.ts`: `journeyLevel({ projectPath, preview, description, check })`
  gives `not_ready`, `ready_to_talk` or `complete` with what is had and what is missing, and
  `setUpByTheApp(check)` gives Decision 1's rule.
- **US-1** reshapes the absent state of `JourneyThreadState.tsx` into the two actions and the notice for a
  Journey the app set up, reads the briefing for the not-started surface, and adds to `startSelectedJourney`
  the setup branch that places the message once the conversation is ready.
- **US-2** adds the line over the composer and the state that says the message in it was placed by the app.
- **US-3** adds the level card to the empty conversation surfaces, its action, and the level line in the
  Journey Briefing panel, if Decision 6's proposals are kept.

## Non-Goals

- The review gesture for an existing Journey and any change to Journeys the app did not set up (DS-006).
- The day-one strip and the canvas's visual vocabulary (DS-005); the icon (DS-007).
- The app's screens in another language; the arrival surface's four starters stay as they are.
- Making the agent read `process/agreements.md` (DS-002's deferred finding) or changing the working
  agreement's text.
- Sending anything for the person, and any model call by the app.
- Any Core change, Core release or new pin; any new native command.
- A release, a tag, a push or a version bump.

## Acceptance Behavior

```text
Given a Journey created by the app in Brazilian Portuguese and not started
When the person selects it
Then the surface shows the notice naming its folder, "Start and set up" as the main action and
  "Start without setting up" beside it

Given a not-started Journey whose briefing has no section from the app
When the person selects it
Then the surface is today's, with "Start this Journey" only

Given the Portuguese Journey
When the person presses "Start and set up"
Then the conversation opens with the cursor in the composer, the composer holds the Portuguese message
  with the Journey's name, parent chain, description, folder and id, the line says nothing is sent until
  the person sends it, the card says "Ready to talk" with Agentic Field and Trails not written yet, and
  nothing was sent

Given the message in the composer
When the person changes a word, then empties the composer
Then the line stays after the change and goes when the composer is empty

Given the message sent by the person
When the agent's turn ends
Then the briefing has the six sections with the app's two as written, the Journey Briefing panel says
  the level is complete, and a new conversation in the Journey shows no card

Given a not-started Journey whose kept language is Spanish
When the person presses "Start and set up"
Then the message is the English text and names Spanish (es) as the language to write and reply in

Given a not-started Journey the app set up
When the person presses "Start without setting up"
Then the conversation opens with an empty composer and the card shows the Journey's level
```

## Implementation Contract

- **Test first, one story at a time, in this order:** TS-1, TS-2, US-1, US-2, US-3. Each story starts with
  the failing test that states its acceptance and goes green before the next begins. Each is its own
  commit (`CV-017.DS-004.TS-1: ...`) with a body that says why it exists.
- **Work happens on `cv-017-journeys-ready-to-work-in`** in `~/.cache/nautilus-cv017`, after `origin/main`
  is merged into it if it moved. The shared checkout takes only these records.
- **The texts are the appendix.** The opening message, the notice, the line and the card are held by
  tests word for word; after approval they change only with a visible change to those tests.
- **Today's start does not change** for a Journey the app did not set up: its surface, its button and its
  existing tests stay as they are.
- **Frontend tests** use `renderToStaticMarkup` and source assertions, the light themes on `--ui-text` and
  `--ui-muted`, and the macOS 12 floor (no lookbehind, no `.at()`, a plain declaration before
  `color-mix()`, no `:has(`). Cargo runs in full at the end, detached and in a clean environment.
- **The census stays at 136.** A story that seems to need a new native command stops and says why.
- **No write reaches a home other than the bound throwaway one,** and no test touches the production home
  or a real Journey's briefing.
- **Nothing outside the children is absorbed.** A finding of the setup turn, a Core defect or a change
  the texts need is recorded and brought to the Navigator.
- **The records follow the code:** story statuses, the DS row, the CV-017 table and the canvas move
  together, and `npm run roadmap:check` runs in a clean environment after each edit.

## Validation Route

The agent runs the suites after each story and records the results in [the test guide](test-guide.md).
The Navigator validates at the end in the dev app, bound to the throwaway home of Decision 8, by the route
in the test guide: a Journey the app set up and one it did not, Start and set up in Brazilian Portuguese,
the line and the card, the message sent by the Navigator and the level reaching complete, a Spanish
Journey's message, and Start without setting up. The agent reads the files, the briefing and the Pi
transcript after each step and records them, including that nothing was sent before the Navigator sent
it. E2E automation is not required: the dev app is the end-to-end route.

## Stop Conditions

Stop and ask the Navigator if: the baselines do not pass before any change; a story seems to need a new
native command or a Core change; the briefing read makes the not-started surface wait visibly (more than
about a second) in the dev app; placing the message would replace text the person wrote; a write would
reach any home but the bound throwaway one; or the agent, given the message, does not reach a complete
briefing, so the text rather than the code needs to change.

## Approval Gate

The Navigator approved this plan on 2026-12-01 without changes. Approval authorizes local implementation and local commits for the five children on the CV-017 branch, the
use of the bound throwaway home of Decision 8, and nothing else. Validation acceptance, pushing, any
release, closing `done` and the debt decisions remain the Navigator's explicit words.

## Revision After the Navigator's First Try (2026-12-01)

The Navigator tried the flow in the dev app and found the opening message plainer than what the exploration
had settled, which was read again from its conversation of 2026-11-28. The Navigator approved a revised
message, in English and Brazilian Portuguese, and two companion changes. This revision replaces the opening
message of the appendix below; the notice and the card change as stated here; every other text stands.

- **The opening message** writes the briefing whole and keeps its title, its Status and every section the
  agent did not write; asks for a Description in prose; an Agentic Field with the main paths, what each holds
  and what it is for; Trails with each finding, decision and document and its path; real Stage and Current
  focus (written, not proposed); a two-level listing of the folder when it holds more than the starting files;
  only the names of the children; `project/readme.md` filled in; an `icon.svg` and its conversion to
  `icon.png` with a tool the machine already has, installing nothing, saying so when there is none; and an end
  as the Working Agreement says. No Done condition. The app converts no image until DS-007, and the
  conversion sentence leaves the message when it does.
- **The notice** now begins by recommending the setup and saying the agent will help, then says what Start and
  set up does and that the agent will create and edit files in the folder.
- **The card** says what each missing section gives the person, not what it is.
- **The Working Agreement** counts a new document or folder among the durable things and says where it goes
  (where it fits, pointed to from the readme of its folder), in both languages. This changes the text DS-002
  wrote; Journeys created before the change show the Working Agreement as not the app's text in the briefing
  check, and the throwaway home has such Journeys.
- **The Agentic Field** is defined in the Working Agreement (the Journey's folder; what is brought into the
  field goes where it fits, is told to the person and added to the briefing's Agentic Field section when it is
  a main path; the original is copied, not moved, unless the person says so), in both languages.
- **Not measured:** how the revised message behaves in a real turn; the length is about 330 words in English.

## Appendix: the Texts, as Drafted

Facts the app injects are in braces; a sentence in square brackets is left out when its fact is missing.
`{chain}` is the parent chain from the root, joined by " / "; `{description}` is on one line and cut at
600 characters.

**The opening message in English.**

```text
Let's set up the Journey "{name}"[, under {chain}]. [I describe it like this: "{description}".] [Its
folder is `{folder}`, where the app has already written the starting files.] Read its briefing with
`mirror identity get journey {id}`, make its Description clearer if it can be, and add an
`## Agentic Field` section (what is in the folder and where to look first) and a `## Trails` section
(the paths for recurring work), both short, writing the briefing as its Working Agreement says.
{language sentence} Then tell me in a few lines what you wrote.
```

The language sentence: "This Journey's language is {name} (`{code}`): write in it and reply in it from
now on." for a kept language, English included; "Write in the language its `## Language` section names,
and reply in that language from now on." when no language is kept on this device.

**The opening message in Brazilian Portuguese.**

```text
Vamos configurar a Journey "{name}"[, dentro de {chain}]. [Eu a descrevo assim: "{description}".]
[A pasta dela é `{folder}`, onde o app já escreveu os arquivos iniciais.] Leia o briefing dela com
`mirror identity get journey {id}`, deixe a Description mais clara se puder e acrescente uma seção
`## Agentic Field` (o que há na pasta e por onde começar) e uma seção `## Trails` (os caminhos do
trabalho recorrente), as duas curtas, escrevendo o briefing como diz o Working Agreement dele. O idioma
desta Journey é português do Brasil (`pt-BR`): escreva nele e, daqui em diante, responda nele. Depois me
diga em poucas linhas o que escreveu.
```

**The notice, over the two buttons.** "Start and set up opens the conversation with a message in the
composer, written for you to read, change and send. Once you send it, the agent will create and edit
files in this Journey's folder[: {folder}]."

**The buttons.** "Start and set up" (main), "Start without setting up" (secondary).

**The line over the composer.** "Nautilus wrote this message for you. Change it as you like: nothing is
sent until you send it."

**The card.** Its title is the level: "Ready to talk", or "Not ready to talk yet". Its lines, each only
when it applies: "Folder: {folder}." or "No folder of its own yet: the agent works in {folder}.";
"Description: written." or "No description yet."; "Not written yet: {sections}."; "The Language or
Working Agreement section is not the app's text."; "Complete when the briefing has its six sections and
the app's two as written."; "Also possible, never required: an image for the Journey and a canvas." Its
action, if kept: "Write the setup message".

**The level line in the Journey Briefing panel, if kept.** "Level: complete.", "Level: ready to talk." or
"Level: not ready to talk yet."

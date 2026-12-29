[< RS034](index.md)

# CR404: Change the Journey a New Mirror Starts With

**Status:** done 2026-12-29, validated by the Navigator on the same day; merged into `main` as `7062a5f9` (`git merge --no-ff rs034-turn-4`). Not released.
**Difficulty (estimated):** medium to large: a change in the Core (the template, the language, the default persona) and the first screen of that Journey in the app; the Navigator corrects it
**Driver:** Navigator
**Delivery:** the Core's part as C14 (drafted 2026-12-28, not sent); the app's part in RS034 Turn 4, after the Core's preview reaches the app through a dev pin
**Requested:** on 2026-12-21, when the Navigator reshaped RS034 around the first experience of a new person: "mudar a jornada que é criada por default". Decided on 2026-12-28: "Ao invés do core criar a jornada 'Personal Growth', o Core criaria uma journey mais convidativa para o usuário começar a conversar com o mirror [...] Essa journey inicial e a persona poderiam ser usadas pelo usuário toda vez que ele quisesse ajuda do mirror para saber o que fazer ou a configurar o mirror dele. [...] ao chegar nessa journey no onboarding o usuário só veja um botão 'How do I Start'".
**Manual:** `guide/journeys-and-conversations.md` and its pair `pt-BR/guide/journeys-and-conversations.md`, in the commit that builds the app's part: what a new Mirror holds and the button of its first Journey. No page names `personal-growth` today.

## Friction

A person who creates their Mirror from the first-run screen opens the app on a Journey they did not ask for, about personal growth, with nothing that tells them how to begin. The app asks the embedded Core to create the home (`desktop.createHome` in `mirror-host/host.mjs`), and the Core seeds it from its own template tree.

## Read in the Code (2026-12-21 and 2026-12-28), Not Run

- `createHome` in the Core (`ts/src/init/createHome.ts`, Core `main` at `18a1fdc4`) takes `homePath` and `userName` only, copies the identity templates with the person's name and seeds identity, personas and Journeys from that tree, all or nothing.
- The only Journey template is `templates/identity/journeys/personal-growth.yaml`. The templates' `README.md` names it twice.
- A Journey can name its own persona: `default_persona` in the Journey's metadata (`journeyDefaultPersona`, `ts/src/mirror/personaRouter.ts`). It is the second choice of a turn, taken only when the router names no persona; the router comes first. The seed writes a Journey row with no metadata (`ts/src/seed/seed.ts`), so a template cannot set it today.
- The app passes `homePath` and `userName` (`host.mjs`, line 225) and nothing about which Journeys to seed or in which language.
- The app already keeps a language for new Journeys, "Follow the system" until the person chooses one in Settings, and writes its own texts by hand in English and Brazilian Portuguese (CV-017.DS-003).
- In a Journey's Conversation the person can fix the persona that answers (DS-007); the app keeps that choice (`persona_choice_state.rs`, `src/domain/personaChoice.ts`). Whether it holds across turns and restarts was not checked for this CR.

## Decided (the Navigator, 2026-12-28)

- **The first Journey is My Mirror** (id `my-mirror`, the same in every language), and it replaces `personal-growth` in the Core's template tree. It is the place a person returns to whenever they want help knowing what to do or setting up their Mirror, not a Journey for the first day only.
- **Its name comes from the Core in the person's language:** "My Mirror" in English, "Meu Mirror" in Brazilian Portuguese. The app tells the Core the language when it creates the home.
- **The Journey and the persona keep their own roles.** The Journey is the place; the Mirror Guide (CR420) is who answers there. The Guide is fixed in the Journey's Conversation by the app's persona choice, and the Core names it as the Journey's `default_persona`, so a turn that reaches the Core without the app's choice still falls to it when the router names no one.
- **On arrival, one button: How do I Start.** It sends a short prompt through the composer asking the agent to introduce itself in the Mirror Guide's voice and begin guiding the person through how to start.
- **The button and its prompt are written by hand in English and Brazilian Portuguese**, chosen by the system language (the default of the language for new Journeys). Any other language gets the English prompt with a sentence naming the language to answer in. The prompt names the language explicitly, as the setup message does.

## What Is Wanted

A person who creates a Mirror opens the app on My Mirror, in their language, and sees one thing to do: **How do I Start**. Pressing it starts a Conversation in which the Mirror Guide introduces itself and guides them. Any later day, the same Journey is where they go to ask the Mirror about the Mirror.

## The App's Part

- The first-run screen passes the language to `createHome` (the system language, or the one already chosen for new Journeys), and keeps it as My Mirror's language in the app's preferences.
- A Mirror just created opens on My Mirror.
- My Mirror's first screen shows **How do I Start** and nothing else to start with.
- Its Conversation has `mirror-guide` as the fixed persona from its first turn.
- The two texts (label and prompt) live beside the other start texts of CV-017, one per language the app carries.

## Decided Later the Same Day (the Navigator, 2026-12-28)

- **The folder.** **How do I Start** does underneath what **Start and set up** does (folder, briefing, Working Agreement), with the Guide's prompt as its message.
- **Sent at once.** The prompt is sent when the button is pressed, as the other start buttons do. How those buttons behave is still to be read in the code before building.
- **The label is translated,** like its prompt: **How do I Start** in English, its Brazilian Portuguese pair by the system language. This departs from the CV-017 rule that kept the start buttons' labels in English, for this button only: it is the one control on the first screen of a person who has just arrived.

## Decided on 2026-12-29 (the Navigator), Replacing Part of 2026-12-28

Reading the code before building showed that **Start and set up** only places its message, and sends nothing, so the decision to send "as the other start buttons do" rested on a wrong fact. The Navigator decided again:

- **The button sends its message at once,** and it is the only start that does.
- **My Mirror creates no folder and runs no setup** (no folder, no Working Agreement written to its briefing): its conversation works without them. This replaces "does underneath what Start and set up does".
- **The first answer** is a short word on what the Mirror is and how it will help the person, an offer to answer their questions and to guide them through the app, and it ends by suggesting the first step, making a first Journey.
- **The agent recommends the next command at the end of every turn.** The button's message asks for it, and the Mirror Guide's own text in the Core already says "I end each answer with one next step they can take".
- **Existing Mirrors do not receive My Mirror.**

## As Built (2026-12-29, not seen running)

- The first-run screen passes the language for new Journeys (`newJourneyDefault.code`) through `create_mirror_home` and `host.mjs` to `createHome`; the host answers the language the Core seeded.
- A new home holds only My Mirror, so the app already opens on it (the first Journey of the registry); nothing was added for that.
- My Mirror's not-started screen shows its name and **How do I Start** / **Como eu começo** (`src/domain/myMirrorStart.ts`, `JourneyThreadState`'s `firstStart`). The button starts the Journey as **Start without setting up** does, places the message, and an effect sends it once the conversation is ready, only while the composer still holds it unchanged.
- The card that asks a Journey to be set up is never shown in My Mirror.
- The language is not written into the app's preferences for My Mirror: the label and the message read the kept language, which is none, and fall back to the language for new Journeys, the one the home was created in. A departure from "keeps it as My Mirror's language", left so because nothing reads it.
- Manual: `guide/journeys-and-conversations.md` and `guide/settings.md`, with their Portuguese pairs.

## Found in Validation (the Navigator, 2026-12-29), Built the Same Day

Commits `f8116a8d` and `1b2146a4` on `rs034-turn-4`, not seen running.

- **The folder was in the wrong place.** A Journey with no folder worked in `~/Mirror Journeys/<id>`, shared by every Mirror on the computer, and `my-mirror` is in every new one. It now works in `~/Mirror Journeys/<home folder name>/<id>`, named as a desk is. A Journey with files at the old place keeps it; an empty one there is not taken; `my-mirror` never takes one. The Navigator kept the Working in line visible.
- **Working in opened nothing** before a first turn made the folder. The click now makes the neutral folder and opens it; a registered folder that is gone and a persona's desk are never made.
- **The first Journey did not reach the list.** The Guide made it with `mirror journey create`, which only Reload Journey tree shows. The first message now asks the agent to guide the person through the app's **+ New Journey** and to read the Nautilus manual for questions about the app. The Navigator decided this is the app's to say, not a Core request: the Guide's text is the Core's and also serves a terminal. And the tree is read again, quietly, when a turn ends, changing the list only when the Journeys changed. Measured before: `readJourneyTree` took about 4 ms on a copy of the dev home and 8 ms on a copy of the production home (61 KB), run with Node outside the app; the bridge's own cost was not measured.
- **A Journey made from My Mirror was proposed as its child**, since New Journey proposes the selected Journey as parent. My Mirror is never proposed as a parent.
- **The personas are read again too** when a turn ends (about 3 to 5 ms on copies of two homes), since people often make them with the agent. Commit `8201c34c`.
- **The manual describes the forms.** The Guide said the manual did not say what Create Journey asks; it now does, and so for a new persona.
- **A link opens Create Journey filled in** (`nautilus:new-journey?name=&slug=&description=`, commit after `8201c34c`): the form covers the chat, so the person could not copy what the agent suggested. Nothing is made until Confirm; it is the only such link, and stays text outside the conversation. The same could be done for a persona if wanted; not built.
- Still to do after the build: a walk of questions about using the app (where to make a Journey, how to change the language, what Working in is), to see whether the Guide answers them or turns them away.

## Verify Before Building

- That the app's persona choice holds across turns and a restart of the app.
- That an existing Mirror is unchanged: `personal-growth` stays where a person has it, and no My Mirror is added.

## Acceptance

Draft, to be confirmed by the Navigator when the Core answers. Tests first.

```text
Given a home created from now on with language en
When its Journeys are listed
Then they hold my-mirror named "My Mirror", with default_persona mirror-guide, and no personal-growth

Given a home created with language pt-BR
When its Journeys are listed
Then my-mirror is named "Meu Mirror"

Given a Mirror just created
When the app opens it
Then it opens on My Mirror, whose only start control is How do I Start, in the system language

Given How do I Start pressed
When the turn ends
Then the answer is the Mirror Guide's, in the person's language

Given an existing Mirror
When the app or the Core opens it
Then its Journeys are unchanged
```

## Falsifier

A new Mirror still starts with `personal-growth`, or opens on another Journey, or its first answer is not the Mirror Guide's or not in the person's language, or an existing Mirror gains My Mirror.

## Not Done

- Everything: nothing is built. The Core's part is a request, not sent.

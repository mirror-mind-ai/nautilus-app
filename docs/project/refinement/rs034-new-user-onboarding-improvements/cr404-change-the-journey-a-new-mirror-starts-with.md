[< RS034](index.md)

# CR404: Change the Journey a New Mirror Starts With

**Status:** planned 2026-12-28: the Navigator decided what the first Journey is; the Core's part is drafted as C14 in [core-request-c14.md](core-request-c14.md), not sent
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

## Open, for the Design

- **The Journey's folder.** A Journey seeded by the Core has no folder, and the agent needs one to work in. Proposed on 2026-12-28 and not decided: **How do I Start** does what **Start and set up** does underneath (folder, briefing, Working Agreement), with the Guide's prompt as its message.
- **Sent or placed.** Whether the prompt is sent at once, as the other start buttons do, or placed in the composer for the person to send. To check how the other start buttons behave before deciding.
- **The label's language.** The rule of CV-017 kept the start buttons' labels in English, like the rest of the interface, and wrote only their messages in Portuguese. The Navigator's word of 2026-12-28 names the button too; to confirm when the acceptance is written.

## Verify Before Building

- That the app's persona choice holds across turns and a restart of the app.
- What the agent's working folder is when a Journey has none, if the folder question is settled otherwise.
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

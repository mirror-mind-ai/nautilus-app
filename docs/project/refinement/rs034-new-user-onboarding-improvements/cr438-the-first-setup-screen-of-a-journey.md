[< RS034](index.md)

# CR438: The First Setup Screen of a Journey

**Status:** captured 2026-12-29; absorbed into [CR440](cr440-the-first-run-walk-journey-and-persona-creation.md) by the Navigator the same day, to be built and closed with it; nothing built
**Difficulty (estimated):** small to medium: copy and the visible buttons of one screen; a question of what the person does next
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-29, after validating CR404 and CR420: "Hoje depois que o prompt é enviado para o composer aparecem alguns botões que não são muito úteis e nenhuma explicação sobre o que é o prompt e o que o usuário deve fazer."
**Manual:** the Journeys page of the guide (`guide/journeys-and-conversations.md`) and its Portuguese pair, in the commit that builds it, since the screen is what the person sees.

## Friction

A new Journey starts with a setup prompt that the app places in the composer. Once it is there, a few buttons appear that do little for a person who has just arrived, and nothing on the screen says what the prompt is, why it is there, or what the person should do with it: send it as it is, change it, or wait.

## Read (2026-12-29), Not Run

- The setup message is written in `src/domain/journeyOpeningMessage.ts` and the start buttons are **Start and set up** and **Start without setting up** (CV-017.DS-004.US-1, CR375).
- The buttons that show after the prompt is placed are not yet identified in the code; that is the first thing to read before building.

## What Is Wanted

Not decided. The Navigator asked for a review of the screen, not a design. Questions to answer with the Navigator before building:
- which of the buttons that appear are not needed, and which one should lead;
- a sentence that says what the prompt is and what the person does next, in plain words, in both languages;
- whether the prompt stays in the composer or is sent at once, as **Start now** does in My Mirror (CR404).

## Verify Before Building

- Which buttons appear after the prompt, and in which state of the Journey each one shows.
- That the sentence is written in English and Brazilian Portuguese, as the app's other start texts are (CR404 decided that the app writes its own texts in both).

## Acceptance

To be written once the Navigator decides the scope. Tests first.

## Falsifier

A person who has just created a Journey cannot say what the prompt is for, or a button that does nothing useful is still the first thing they see.

## Not Done

- Everything: nothing is built.

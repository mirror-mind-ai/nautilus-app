[< Parent](../index.md)

# CV-017.DS-003.TS-3 - The App's Texts in the Journey's Language

**Status:** 🔵 In progress

Built on 2026-11-30 (`43761fd1` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** Technical Story

---

## Technical Story

In order that a Journey created in Portuguese reads in Portuguese from its first file,
As the app,
I want the texts it writes for a Journey written by hand in each language it carries,
So that no model, key or network call is needed and the Journey's name is never translated.

## Outcome

The five starting files (`src-tauri/src/journey_ground.rs`) and the Language and Working Agreement
sections of the briefing (`src/domain/journeyWorkingAgreement.ts`) exist in English and in Brazilian
Portuguese, as drafted in the plan's appendix. In any other language they are in English, and the
Language section names the language the agent must use. Folder names, file names and the briefing's
section headings stay in English in every language, because the app and the agent find them by name.
The briefing check (DS-002.TS-3) compares both sections with the text of the language the app keeps
for the Journey, and, when it keeps none, with the text of the language the Language sentence names in
either language. The canvas prompts (`journeyCanvasPrompts.ts`) name the Journey's language explicitly
when the app keeps it, and keep today's rule when it does not.

## Acceptance Behavior

```text
Given a Journey created in Brazilian Portuguese
When its five starting files and its briefing are read
Then they are the Brazilian Portuguese texts, with its name, description and date as the only facts

Given a Journey created in Spanish
When its files and briefing are read
Then they are the English texts, and the Language section names Spanish (es)

Given each language's Working Agreement
When the two are compared
Then they hold the same paths and commands, the same number of terms, and stay under 3,000 characters

Given a briefing whose app sections are in Brazilian Portuguese as the app writes them
When the check reads it
Then both sections are "as written" and the language is Brazilian Portuguese (pt-BR)

Given a Journey whose language the app keeps
When the canvas teaching or redraw message is composed
Then its language rule names that language and says to write in it whatever the language of the message
```

## Validation

Rust tests on the starting files in both languages (Windows-safe paths), vitest on the sections, the
parity of the two agreements, the check and the canvas prompts.

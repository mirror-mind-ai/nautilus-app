[< Parent](../index.md)

# CV-017.DS-004.TS-1 - Compose the Opening Message

**Status:** 🔵 In progress

Built on 2026-12-01 on the CV-017 branch (`7dcad703`); the suites are green ([test guide](../test-guide.md)). Waits for the Navigator's validation in the dev app.
**Type:** Technical Story

---

## Technical Story

In order to start a Journey's setup with no interview and no model call,
As the app,
I want to compose the opening message from the facts I already know,
So that the person reads, changes and sends a message that asks the agent to write the briefing in the Journey's language.

## Outcome

A pure module, `src/domain/journeyOpeningMessage.ts`, in the style of `journeyCanvasPrompts.ts`:
`openingMessage(facts, language)` composes the message of [the plan](../plan.md)'s appendix from the
Journey's name, parent chain, description, folder and id. The text is written by hand in English and
Brazilian Portuguese; another kept language gets the English text naming it, and a Journey with no
language kept on this device gets the English text pointing at the briefing's Language section. The
message asks no questions, carries none of the working agreement, and says explicitly, in the Journey's
language, to write the briefing and to reply in that language from then on. About eighty words of its
own, because it has to say what Agentic Field and Trails hold.

## Acceptance Behavior

```text
Given a Journey in Brazilian Portuguese under "Personal growth", with a description and a folder
When the message is composed
Then it is the Portuguese text of the appendix with those facts, and nothing else

Given a Journey whose kept language is Spanish
When the message is composed
Then it is the English text and names Spanish (es) as the language to write and reply in

Given a Journey with no kept language, no parent and no description
When the message is composed
Then it is the English text without the chain and the description, pointing at the Language section
```

## Validation

A vitest file over the pure module, holding both texts word for word. In the dev app, the message in the
composer after Start and set up.

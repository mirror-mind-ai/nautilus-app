[< Parent](../index.md)

# CV-015.DS-002.TS-5 - The Desk's Setup Message

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented on 2026-12-21 on the branch `cv-015-ds-002-the-desk` (`a2d40862`). Test written first
and seen failing; the message is the appendix's in each language, under 400 words.
**Type:** Technical Story

---

## Technical Story

In order that a desk is filled once and can be brought up to date without harm,
As the app's frontend,
I want one setup message, idempotent by inspection as CR375's is, composed from the facts the app
knows and never sent by the app,
So that the agent fills the desk the first time and finds nothing to do the second.

## Outcome

`src/domain/personaDeskOpeningMessage.ts`: the appendix's message in English and Brazilian Portuguese,
with the persona's name, id, desk and language put in, under 400 words in each.

## Acceptance Behavior

```text
Given the Coach, its desk and Portuguese
When the message is composed
Then it is the appendix's Portuguese text with those facts, and nothing else

Given a language the app has no text in
When the message is composed
Then it is the English text naming that language
```

## Scope

- The pure composer and its tests.

## Out Of Scope

- Placing it in the composer (US-1).

## Validation

Vitest on the words, the facts and the length.

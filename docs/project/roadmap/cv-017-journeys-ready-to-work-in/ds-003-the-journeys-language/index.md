[< CV-017](../index.md)

# CV-017.DS-003 - The Journey's Language

**Status:** 🟡 Planned

Pulled on 2026-11-30, the day DS-002 closed. Its flow unit and plan wait for the Navigator.

## Outcome

Every Journey has a language, filled from the system language, and the texts the app writes for it
(the fixed parts of the briefing, the starting files, the opening and review messages) reach that
language once. Without a key or on failure they stay in English, with one line naming the language the
agent must use. Full internationalization of the app is not part of this story.

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-003.US-1 | A Language Field on the Journey Form | User Story | The create and edit forms carry a language, filled from the system language, with the same default for Journeys that predate the field | 🟡 Planned |
| CV-017.DS-003.TS-1 | Read the System Language | Technical Story | The webview's language is read and reduced to one language name on WebKit 15 and WebView2, measured on both | 🟡 Planned |
| CV-017.DS-003.TS-2 | Keep the Language Beside the Journey | Technical Story | The app keeps a Journey's language in its own data, as it keeps a Journey's image (CR302), because the Core's Journey calls take none | 🟡 Planned |
| CV-017.DS-003.TS-3 | Translate the App's Texts Once | Technical Story | A new native command makes the app's first OpenRouter completion call with the stored key; a result is accepted only if it keeps the Journey's name, is cached per language and text version, and falls back to English with the language named | 🟡 Planned |
| CV-017.DS-003.US-2 | Know Before the Name Leaves the Machine | User Story | Before translation first runs, the notice says once that the Journey's name goes to OpenRouter | 🟡 Planned |

## Order

TS-1 and TS-2 come first and do not depend on each other. US-1 needs both. TS-3 needs the fixed text of
DS-002.TS-1. US-2 comes with TS-3.

## Done Condition

Every story above is done. A Journey created in Portuguese in the dev app receives its fixed texts in
Portuguese with its name intact, and the same Journey with no key receives them in English with the
line naming Portuguese.

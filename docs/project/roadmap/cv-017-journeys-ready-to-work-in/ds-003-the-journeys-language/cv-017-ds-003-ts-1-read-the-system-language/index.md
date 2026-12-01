[< Parent](../index.md)

# CV-017.DS-003.TS-1 - Read the System Language

**Status:** 🔵 In progress

Built on 2026-11-30 (`4dce3f36` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** Technical Story

---

## Technical Story

In order to give "Follow the system" a meaning on every machine,
As the app,
I want to reduce the webview's list of languages to one of the languages the app offers,
So that a new Journey's default language is the one the person's system uses.

## Outcome

A pure module, `src/domain/journeyLanguages.ts`, holds the languages the app offers (the eleven of the
voice list, with Portuguese as Brazilian Portuguese) and reduces `navigator.languages` to one of them:
the first entry whose primary subtag is on the list, any `pt` as Brazilian Portuguese, and English
when none is.

**Measured on 2026-11-30, outside the app:** a WKWebView on this Mac (macOS 26, system language
`pt-BR`) answered `navigator.language` `pt-BR` and `navigator.languages` `["pt-BR"]`, both in a bare
process and inside an `.app` whose `CFBundleDevelopmentRegion` is English and which has no
localizations, as Nautilus's own bundle. **Not measured:** WebKit 15 on macOS 12 and WebView2 on
Windows. They are declared, and the setting of US-2 is the way out when they read another language.

## Acceptance Behavior

```text
Given the webview's languages are ["pt-BR"], ["pt-PT"] or ["pt"]
When the app reduces them
Then the result is Brazilian Portuguese (pt-BR)

Given the webview's languages are ["sv-SE", "de-DE"]
When the app reduces them
Then the result is German (de), the first one on the list

Given no language on the list, or an empty list
When the app reduces them
Then the result is English (en)
```

## Validation

A vitest file over the pure module. In the dev app, the Settings line of US-2 names the language the
webview read.

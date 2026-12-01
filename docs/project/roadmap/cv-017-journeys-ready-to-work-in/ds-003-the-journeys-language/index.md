[< CV-017](../index.md)

# CV-017.DS-003 - The Journey's Language

**Status:** ✅ Done

Pulled on 2026-11-30, the day DS-002 closed. Flow unit `delivery_story`; the [plan](plan.md) was approved
the same day, with a Journey's language kept in the app's preferences (its Decision 2). The five stories
were built the same day on the CV-017 branch, with the suites green ([test guide](test-guide.md)); the
Delivery Story was validated by the Navigator in the dev app and closed on 2026-11-30, its debt review deferred with six items ([review](review.md)). It stays on the CV-017 branch and enters `main` together with DS-002 and DS-004.

## Outcome

A new Journey has a language, filled from a default the person sets in Settings ("Follow the system"
until they choose one). The texts the app writes for it, the five starting files and the Language and
Working Agreement sections of its briefing, are in that language when the app carries it (English and
Brazilian Portuguese); in any other language they are in English, and the Language section names the
language the agent must use. The canvas prompts name a Journey's language explicitly. Full
internationalization of the app is not part of this story.

## Decided on 2026-11-30, Before the Plan

The Navigator changed what the exploration of 2026-11-28 had set for the language:

- **No translation by a model.** The app's texts are written by hand for each language it carries,
  English and Brazilian Portuguese to begin with. There is no OpenRouter call, no cost and no failure
  mode, and a Journey's name enters a text as a fact, never translated. A translation by model for
  other languages may come back later as its own story.
- **No notice that the Journey's name leaves the machine.** The former US-2 was dropped: much of the
  person's data already reaches OpenRouter without one, and what goes where belongs in the terms of
  use, not in the create dialog.
- **A setting for the default**, so a person whose system is in one language can work in another.
- **The canvas prompts** name the Journey's language explicitly.
- **A Journey's language is kept in the app's preferences**, as a structured value, not read back from
  the briefing's text (the plan's Decision 2, settled when the plan was approved).
- **DS-004's opening message** says explicitly, in the Journey's language, to write the briefing and to
  reply in that language from then on.

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-003.TS-1 | Read the System Language | Technical Story | The webview's languages are reduced to one of the app's languages; measured in a WKWebView on macOS 26, declared for WebKit 15 and WebView2 | ✅ Done |
| CV-017.DS-003.TS-2 | Where a Journey's Language Is Kept | Technical Story | The default for new Journeys and each Journey's language live in the app's preferences, as structured values; the default is stored only when chosen | ✅ Done |
| CV-017.DS-003.TS-3 | The App's Texts in the Journey's Language | Technical Story | The starting files and the briefing's two app sections in English and Brazilian Portuguese, English with the language named otherwise; the check reads both, and the canvas prompts name the language | ✅ Done |
| CV-017.DS-003.US-2 | A Language for New Journeys in Settings | User Story | Settings, You, offers "Follow the system" or one of the app's languages as the default for new Journeys | ✅ Done |
| CV-017.DS-003.US-1 | A Language Field on the Journey Form | User Story | The create form carries the language, filled with the default; the edit form shows it and a change rewrites the app's two sections in the new language | ✅ Done |

## Order

TS-1 and TS-2 come first and do not depend on each other. TS-3 needs DS-002.TS-1's text and TS-2's
reading. US-2 needs TS-1 and TS-2. US-1 needs all of them.

## Done Condition

Every story above is done. On a system in Brazilian Portuguese, a Journey created in the dev app gets
its starting files and the app's briefing sections in Brazilian Portuguese with its name intact; with
English chosen in Settings the next one gets them in English, and with Spanish, in English with Spanish
named; and a real turn in the Portuguese Journey writes the briefing's own parts in Portuguese.

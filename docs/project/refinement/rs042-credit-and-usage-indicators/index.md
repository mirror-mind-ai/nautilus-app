[< Refinement Workbench](../index.md)

# RS042 - Credit and Usage Indicators

**Status:** active, four CRs captured (CR407 to CR410) and nothing built

## Framing

Opened by the Navigator on 2026-12-21, from two questions: what happens today when the OpenRouter key runs out of credit, and whether the app can show how much credit is left there and on DeepSeek, whose model is paid by credit on an API key and not by a subscription. The usage line under the composer already shows a subscription's windows (Claude, ChatGPT); nothing shows a credit balance.

What was read before capturing, in the code and in the providers' documentation, and not run:

- The OpenRouter key the app keeps serves Mirror's context in each turn and Mirror's background learning, not the Conversation's model. The app checks it with `GET /api/v1/key` and reads only the status code, so a key with no credit is shown as working, or as unreachable, and never as out of credit (`src-tauri/src/openrouter_key.rs`).
- The Core degrades a turn's context when a provider call fails and the app says "This turn went without Mirror's context" when the error reaches it; what a 402 does in that path was not measured.
- OpenRouter answers `GET /api/v1/key` for any key, with the key's spend and, if the key has a cap, `limit` and `limit_remaining`. The account's whole balance, `GET /api/v1/credits`, asks for a management key by its current documentation. The Navigator decided on 2026-12-21 that the cap per key is enough, and that no management key is kept.
- DeepSeek answers `GET https://api.deepseek.com/user/balance` with the key itself: `is_available` and a balance per currency. Without balance its calls get 402 "Insufficient Balance". The app does not hold that key; Pi does.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 407 | [CR407](cr407-say-out-of-credit-when-it-is-out-of-credit.md): Say "Out of Credit" When It Is Out of Credit | captured | first: it corrects behaviour that hides the cause today; starts by measuring what the Core does with a 402 |
| 408 | [CR408](cr408-show-what-is-left-of-the-openrouter-key.md): Show What Is Left of the OpenRouter Key | captured | the cap per key, from `GET /api/v1/key`; no management key |
| 409 | [CR409](cr409-show-the-deepseek-balance.md): Show the DeepSeek Balance | captured | three ways documented; the Navigator chooses when the CR is built |
| 410 | [CR410](cr410-warn-before-the-credit-runs-out.md): Warn Before the Credit Runs Out | captured | follows CR408 and CR409; the threshold is the Navigator's |

CR407 changes what a refusal says. CR408 and CR409 add a reading each, and CR410 turns the readings into a warning.

[< Refinement Workbench](../index.md)

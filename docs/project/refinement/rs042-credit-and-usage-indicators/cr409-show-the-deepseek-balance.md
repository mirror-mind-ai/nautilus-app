[< RS042](index.md)

# CR409: Show the DeepSeek Balance

**Status:** captured 2026-12-21; nothing built
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21: "é possível medir o uso no provedor deepseek? O modelo dele não é assinatura, é uma api key que colocamos crédito. Eu queria poder ver quanto falta pra acabar." The Navigator asked that the options be documented and the choice be made when the CR is built.

## Friction

DeepSeek is paid by credit loaded on an API key, so there is no usage window to show, the way the usage line shows a subscription's. The app shows nothing about its balance, and a turn with no balance fails with the provider's 402.

## What the Provider Offers (read in its documentation on 2026-12-21, not run)

- `GET https://api.deepseek.com/user/balance`, with the key as a bearer token, returns `is_available` and, per currency, `total_balance`, `granted_balance` and `topped_up_balance`, as strings. The documented example is in CNY.
- Without balance, calls fail with 402 "Insufficient Balance".
- A balance has no window and no reset. "How much is left before it ends" is the balance in money; a number of days is an estimate from recent spend and, if shown, is marked as one.

## The Difficulty

The key is not the app's. It sits in Pi's credentials, written by the provider's login (`pi_auth.rs` lists `deepseek` as an API-key provider). The app has so far avoided reading Pi's credentials.

## Options (the choice is the Navigator's, when the CR is built)

1. **A Pi extension reads the balance and hands the app only the number.** Same shape as `mirror-host/usage-limits.mjs`, which forwards the usage of Claude and ChatGPT through a status the app reads. The key never leaves Pi. Costs: a new extension and a schema, a request of its own (the existing extension makes none), and a rule for when to ask (at the start of a turn, or on an interval).
2. **The app reads the credential from Pi and asks DeepSeek itself.** The simplest to build. It creates an exception to the rule that the app does not read Pi's credentials, and the privacy page would have to say so.
3. **The person pastes the key into the app, for this indicator only.** Works with no change to Pi. Keeps two copies of one secret, and the copy can go stale when the key is rotated.
4. **Say nothing of the balance, and only name the 402** (CR407's reading, extended to DeepSeek). The least that serves, and not what was asked.

## Verify Before Building

- A real call to `/user/balance` with the Navigator's key, kept as the test's fixture: the currency, the strings, `is_available` when the balance is zero.
- Whether Pi lets an extension make its own HTTP request with the stored credential, and how the credential reaches it. Not read.
- Whether the app's "Out of credit" wording of CR407 is shared with this provider.

## Acceptance

To be written once the option is chosen. Whatever the option, the key is not shown, not logged and not sent anywhere but DeepSeek, and the balance says when it was read. Tests first.

## Falsifier

The balance shown is not what DeepSeek answered, the key leaves where the chosen option keeps it, or an estimate in days is shown as a fact.

## Not Done

- Everything: nothing is built and the option is not chosen.

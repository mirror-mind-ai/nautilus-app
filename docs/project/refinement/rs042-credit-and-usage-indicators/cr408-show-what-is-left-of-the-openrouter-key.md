[< RS042](index.md)

# CR408: Show What Is Left of the OpenRouter Key

**Status:** captured 2026-12-21; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21: "É possível ter um indicador de quanto temos de crédito nela?" and, asked whether the cap per key was enough: "basta o teto por chave".

## Friction

The app knows whether the OpenRouter key was last accepted, and nothing about how much it has left.

## Decision

The Navigator decided on 2026-12-21 that the cap per key is enough. The app does not keep a management key and does not read the account's whole balance (`GET /api/v1/credits`, which asks for one by OpenRouter's current documentation).

## Read in the Documentation (2026-12-21), Not Run

`GET /api/v1/key`, with the key the app already keeps, returns the key's spend (`usage`, daily, weekly, monthly) and, when the key has a cap, `limit` and `limit_remaining`. It is the call `check_key` already makes; today only its status code is read.

## What Is Wanted

In Settings, where the key is shown, the cap and what is left of it, and the spend of the month. The person sets the cap at OpenRouter, on the key; where there is none, the app says there is no cap and shows only the spend. The reading is taken with the existing check, with no new request, and the line says when it was read.

## Verify Before Building

- The exact shape of the response, from a real call with the Navigator's key, kept as the test's fixture. Unit of the values (documented as USD) and which field is absent when there is no cap.
- Where else the line should appear (the usage line under the composer, or only Settings). Left to the Navigator.

## Acceptance

With a capped key, Settings shows the remaining cap and the month's spend, read from OpenRouter, with the time of the reading. With an uncapped key, it says there is no cap. The key is never shown. Tests first.

## Falsifier

The app shows a number it did not read from OpenRouter, shows a stale number without its age, or needs a second key.

## Not Done

- The account's balance, by decision.
- The warning before the credit ends is CR410.

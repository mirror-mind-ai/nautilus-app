[< RS042](index.md)

# CR410: Warn Before the Credit Runs Out

**Status:** captured 2026-12-21; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21, with the indicators of OpenRouter and DeepSeek: "quanto falta pra acabar".

## Friction

A balance read in Settings is read when someone looks. The turn that finds the credit gone is the one that fails.

## What Is Wanted

When what is left of the OpenRouter key's cap (CR408) or of the DeepSeek balance (CR409) falls under a limit the person sets, the app says so where they will see it, once, and again only if it falls further or comes back and falls again. The limit is the Navigator's to choose; the CR does not pick a number.

## Verify Before Building

- Where a warning lives without becoming noise: the usage line under the composer, a notice on the turn, or Settings. The usage line already has a "only near a limit" setting that this could follow.
- When the readings are taken, since CR408 reads with the check and CR409 may read on an interval.
- What a limit means for a cap in dollars and a balance in another currency.

## Acceptance

To be written once CR408 and CR409 exist and the limit is chosen. Tests first.

## Falsifier

The warning repeats on every turn, or never comes before the 402 does.

## Not Done

- Everything: nothing is built. It depends on CR408 and CR409.

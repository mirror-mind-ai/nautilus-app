[< RS042](index.md)

# CR407: Say "Out of Credit" When It Is Out of Credit

**Status:** captured 2026-12-21; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21: "o que acontece hoje se a api key da open router fica sem crédito?"

## Friction

When the OpenRouter key has no credit, OpenRouter answers 402 to every call. The app has three places that meet it, and none names it:

- **Settings, the key check.** `check_key` calls `GET /api/v1/key` and maps only 401 and 403 to "refused"; any other failure becomes "unreachable" (`openrouter_key.rs`). That endpoint is documented to answer for a key with no credit, so the check most likely says the key works.
- **A turn's Mirror context.** The Core calls OpenRouter once per provider call, within a bound, and degrades when a call fails. If the error reaches the app, the turn shows "This turn went without Mirror's context:" with the provider's words. If the Core absorbs it, the turn goes on with less context and no word.
- **Mirror's learning, every ten minutes.** A run ends `failed` with the error message and starts again at the next run, so no memory is learned while the credit is out.

## Read in the Code (2026-12-21), Not Run

The three places above, in `openrouter_key.rs`, `mirror_context.rs` and `mirror_learning.rs`, and the Core's `deliverContext.ts` header comment ("A failed call degrades"). A 402 was never produced.

## What Is Wanted

A 402 from OpenRouter is named as lack of credit in each place: Settings, the note of a turn that went without Mirror's context, and the learning status. The person is told what to do (add credit at OpenRouter), and nothing else is promised.

## Verify Before Building

- **Measure first.** With a test key that has no credit, what does the Core do with a 402 in context delivery and in learning: raise, degrade silently or retry? The answer decides whether the change is in the app, in the Core (which needs its own authorization) or in both.
- What OpenRouter returns to `GET /api/v1/key` for a key with no credit, and with a key whose cap is spent.
- Whether the body of a 402 carries a message the app can show as is.

## Acceptance

With a key that has no credit: Settings does not say the key works without saying it has no credit; a turn that cannot get Mirror's context says it is for lack of credit; the learning status says the same. With credit, nothing changes. Tests first.

## Falsifier

A key with no credit is still shown as working, or a 402 still reads as a generic failure or as a network problem.

## Not Done

- Everything: nothing is built. The balance itself is CR408.

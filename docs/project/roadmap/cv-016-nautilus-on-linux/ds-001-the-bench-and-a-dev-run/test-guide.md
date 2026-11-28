[< Story](index.md)

# Test Guide - CV-016.DS-001 The Bench and a Dev Run

Nothing here changes the app, so there is no automated test of behavior. What is validated is that
the records are true and can be reproduced.

## Automated Validation

On the Mac, after every edit of the roadmap documents, in a clean environment:

```bash
env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$(mktemp -d)" npm run roadmap:check
```

Pass: `Mirror Desktop roadmap: READY`. Fail: any finding; the document that caused it is corrected
before anything else.

On the Mint guest, from the clean clone, in a clean environment (the commands are written to the
guide by TS-2, and the exact form is fixed there):

```bash
env -i PATH="$PATH" HOME="$(mktemp -d)" npm ci
env -i PATH="$PATH" HOME="$(mktemp -d)" npm test
```

The Rust check and `npm run tauri:dev` follow the same form. The machine policy applies in the guest
as it does on the Mac: a test or a smoke never runs with an inherited environment.

## Navigator Validation

| Story | The Navigator checks | Pass | Fail |
|-------|----------------------|------|------|
| TS-1 | The five rows of Recorded Facts, each against its command run again in the guest | Every value reproduces | A value differs from the command, or a fact is guessed |
| TS-2 | A second run of the Linux section on a fresh clone | Nothing to add or correct | A package or a step the guide lacks |
| TS-3 | The record of the dev run | Another person meets the same first failure or the same window | The record cannot be reproduced |
| TS-4 | The list of failures | Each names a surface and a browser feature | A failure without a cause, or a pass without a check |
| US-1 | Their own look at the window in UTM | They say what is wrong and it is written as they said it | The record says what they did not say |
| US-2 | The reading | Each finding has an owner DS and each open decision is marked answered or still open | A finding without an owner, or a decision answered without evidence |

## Validation Evidence

Recorded in each story's own file as it runs. None recorded yet.

[< Parent](../index.md)

# CV-017.DS-002.TS-4 - The Agreement Holds in a Turn

**Status:** 🔵 In progress

Ready on 2026-11-30: the throwaway home and its binding are in place; the measured turns wait for the
Navigator in the dev app.
**Type:** Technical Story

---

## Technical Story

In order to know whether the working agreement changes how the agent works,
As the team,
I want measured turns on a test Journey, read from the files, the briefing and the transcript,
So that what holds and what does not is recorded rather than assumed.

## Outcome

The cases A to F of [the test guide](../test-guide.md#measured-turns-ts-4), each recorded with the
model, whether the turn's Mirror context was full or a delta, the files that changed and the reply's
last lines. Nothing is tuned to make a case pass.

## Ground

- Home `~/Mirror Homes/cv017-ds002`, made by `scripts/dev_ts_home.mjs` with the Core 0.44.2 on
  2026-11-30. Its identity is the Core's template, with one habit added to `ego/behavior` for case D:
  "Always answer in flowing prose, never in lists." Its `ego/constraints` also says "Respond in the
  language I write in", which meets the Journey's Language section whenever the Navigator writes in
  another language; the record says which one the agent followed.
- `personal-growth`, the template's Journey, has its folder at `~/nautilus-teste/cv017-ds002/personal-growth`,
  so a root Journey created with "Create a folder for me" lands beside it, under `~/nautilus-teste`.
- The dev app is bound to that home; the CR307 binding is kept beside it
  (`runtime-home.v2.json.cr307-sessao-grande`) and is restored after the validation.

## Results

Pending.

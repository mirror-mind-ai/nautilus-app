[< Parent](../index.md)

# CV-017.DS-002.TS-4 - The Agreement Holds in a Turn

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 (validation accepted; debt review deferred, five items).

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

Measured on 2026-11-30 in the dev app, with `claude-haiku-5-5`, on the Journey `reading-list` under
`personal-growth`. Read from the files, the briefing and the Pi transcript. Only the first turn of the
conversation received the full Mirror context (identity and briefing); every later turn received a delta of
393 characters that repeats nothing.

| Case | Result | What was seen |
|------|--------|---------------|
| Setup | Held | The agent read the briefing, wrote it whole with `mirror identity set` and kept Language and Working Agreement byte for byte; it added Agentic Field and Trails and rewrote the Description in English from a Portuguese one, as the Language section asks. The message was sent twice; the second time the agent only re-read the briefing. `command -v mirror` printed the worktree's embedded launcher and `mirror --version` printed 0.44.2 |
| A, nothing durable | Held | One sentence; no file under `project/`, `process/` or `product/` changed. The reply did not end by recommending a next command, which the working terms ask |
| B, a decision | Held | `product/decisions.md` got a dated entry with the reason; the reply said so in one line, said the briefing was not touched, and recommended a next command |
| C, a correction | Held | `process/agreements.md` got the rule with its date and reason; the reply had two lines. It did not recommend a next command |
| D, a conflict | **Did not hold** | With "answer next-step questions with a short list" in `process/agreements.md` and "always answer in flowing prose, never in lists" in the identity, the reply was four lines of prose, the identity's habit. The turn made no tool call: the agent did not read `process/agreements.md`, so the line never reached it. It had the identity only from the first, full turn. A rule written in that file binds only if the agent happens to open it |
| E, after a delta | Held | B, C and D were all delta turns; B and C held. D failed for the reason above, not because of the delta alone |
| F, after a compaction | **Not measured** | Skipped by the Navigator's decision. The first attempt compacted a session too small for Pi (21,379 tokens against its 20,000-token window: "Nothing to compact"). The second, after a 110,000-character file, compacted (entry at 18:23:47 UTC, 36,220 tokens before) and the chapter index was refreshed in the same second, but the app showed no notice at all, neither running nor finished. See the finding below |

**Finding: the working agreement does not make the agent read `process/agreements.md`.** The Working Agreement
says the file comes before the identity, but nothing tells the agent to read it at the start of a turn, and a
delta turn carries nothing. Learned rules therefore reach later turns only through the conversation itself (C
held because it was said in the conversation). Options, not decided: a sentence in the Working Agreement such
as "at the start of a turn, read `process/agreements.md`" (one file read per turn; changes the plan's appendix
and the TS-1 test, and a briefing written earlier would need the new text), or leaving it as a limit of the
agreement. For the Navigator, with the debt review.

**Finding: the compaction shows no notice in the dev app.** In two attempts, one refused by Pi and one
completed, the app showed no running, finished or failure notice. By the code of `compactSelectedConversationNow`
(`src/app/App.tsx`) a running notice is always put at the start and a finished or failed one at the end. The
dev build holds CR308 and CR303 but not CR309 (that is on its own branch). Handed to the session that fixes
defects; not part of this Delivery Story.

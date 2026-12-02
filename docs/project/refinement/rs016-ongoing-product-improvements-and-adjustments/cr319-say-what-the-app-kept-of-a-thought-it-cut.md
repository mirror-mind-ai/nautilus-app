[< RS016](index.md)

# CR319: Say What the App Kept of a Thought It Cut

**Status:** captured 2026-12-01; the wording is decided, the implementation waits for the Navigator
**Driver:** Navigator
**Requested:** on 2026-12-01, in this Journey, while reading a turn's reasoning: "What is this message that appears now and then in the reasoning? REASONING TRUNCATED AT THE 8 KB BLOCK LIMIT." Then, on the wording: "How do you think the label should read?"

## Friction

A thought long enough to be cut shows a note under it: "Reasoning truncated at the 8 KB block limit." A turn whose reasoning passed the 64 KB ceiling shows a second: "Reasoning elided at the 64 KB turn limit."

The note says three things wrong. The word "Reasoning" does not match "Thinking" in the header of the same box. "8 KB" is not what the bound measures: `REASONING_BLOCK_MAX_CHARS` is 8,192 UTF-16 code units, so accented Portuguese is cut earlier than the byte figure suggests. And "block limit" names our mechanism, so a reader can take it for the model having stopped thinking, when what was cut is the copy the app keeps.

## Decision

Two sentences, one for each cut, in `src/app/LiveRuntimeActivity.tsx` (lines 124 and 127).

- Cut block: **"Only the beginning of this thought is kept."**
- Turn ceiling: **"The rest of this turn's thinking was not kept."**

The reasons: the vocabulary follows the header; the number leaves, because it is the one fact the app knows imprecisely and the one that least serves a reader; the sentence says the app's copy was cut, not that the model stopped.

Not included: "The full thought is in the Pi session." It is true, the Pi session keeps the whole thinking (measured on 2026-12-01 on a 28,732 character block the app had cut), but it only helps a reader who knows what a Pi session is. To add it is a separate decision.

The same unit error sits in the size label of the same box, `reasoningSizeLabel`, which divides a character count by 1024 and calls it KB, so a cut block always reads "8.0 KB". Fixing it is a separate decision; leaving it unfixed makes the new note and the old header disagree in the same screen.

## Falsifier

Open a thought that was cut: the note reads "Only the beginning of this thought is kept.", with no "8 KB" and no "Reasoning". Open a turn that reached the ceiling: it reads "The rest of this turn's thinking was not kept." If either note still names a block limit in KB, this CR reopens.

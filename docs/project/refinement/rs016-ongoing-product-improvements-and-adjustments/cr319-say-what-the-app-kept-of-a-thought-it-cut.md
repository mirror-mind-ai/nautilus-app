[< RS016](index.md)

# CR319: Say What the App Kept of a Thought It Cut

**Status:** decided 2026-12-01; the wording and the scope are settled, the implementation waits for the Navigator's word
**Driver:** Navigator
**Requested:** on 2026-12-01, in this Journey, reading a turn's reasoning: "What is this message that appears now and then in the reasoning? REASONING TRUNCATED AT THE 8 KB BLOCK LIMIT." Then, on the wording: "How do you think the label should read?" The next day the header came into the same decision: "Ok, fix the header too. Create the CR and document it, but do not implement it now."

## Friction

A thought long enough to be cut shows a note under it: "Reasoning truncated at the 8 KB block limit." A turn whose reasoning passed the 64 KB ceiling shows a second: "Reasoning elided at the 64 KB turn limit."

The note says three things wrong. The word "Reasoning" does not match "Thinking" in the header of the same box. "8 KB" is not what the bound measures: `REASONING_BLOCK_MAX_CHARS` is 8,192 UTF-16 code units, so accented Portuguese is cut earlier than a byte figure suggests. And "block limit" names our mechanism, so a reader can take it for the model having stopped thinking, when what was cut is the copy the app keeps.

The same box carries the second half of the problem. The size in the header comes from `reasoningSizeLabel` (`src/app/LiveRuntimeActivity.tsx`, lines 81 to 84), which divides a character count by 1024 and calls the result KB. A block of 1,297 characters reads "1.3 KB", and a block that was cut always reads "8.0 KB", which is both a wrong unit and the one number a reader could mistake for the model's own limit.

## Decision

One CR, because the note and the header describe the same thing in the same box and cannot be right one at a time. Two CRs would have to be released together to avoid a screen that contradicts itself.

- **Cut block:** "This thought is longer than the app keeps, so only its beginning is kept."
- **Turn ceiling:** "This turn's thinking already filled what the app keeps, so the rest was not kept."
- **Header size:** counts characters and says so, "1.3k characters" and "8.2k characters", using 1000 as the thousand, above the same 1000 character threshold the label already had.

The reasons: the vocabulary follows the header; the note loses its number, because it is the one fact the app knows imprecisely and the one that least serves a reader; the sentence says the app's copy was cut, not that the model stopped; and the header keeps a measure, which is what a header is for, but one that names what it measures.

The sentences explain the cause, which the first draft only named the outcome of. The Navigator refined them on 2026-12-01: a reader meeting this note is asking, silently, whether this is a failure or a limit, and the causal form answers before the doubt forms. His word was "very long"; it became "longer than the app keeps", which names the bound instead of judging the thought. The relative form also ages well: a change of bound, which CR076 showed is plausible, would leave it true, where the figure would have to be rewritten with it. The cost is one clause in small text, paid here because it is the only place the reason fits.

What the header measures is the text that was kept, not what the model produced. On a cut block that is exactly 8,192 characters, so "8.2k characters" is true of what is on screen and silent about what is not. The note supplies that part.

Not included: "The full thought is in the Pi session." It is true, the Pi session keeps the whole thinking (measured on 2026-12-01 on a 28,732 character block the app had cut), but it only helps a reader who knows what a Pi session is. The Navigator declined it.

## What Changes

`src/app/LiveRuntimeActivity.tsx`, three places, and no Rust:

- Line 124, the truncation note, becomes the first sentence.
- Line 127, the elision note, becomes the second.
- `reasoningSizeLabel` (lines 81 to 84) returns `${(text.length / 1000).toFixed(1)}k characters` instead of `${(text.length / 1024).toFixed(1)} KB`.

`src/tests/runtimeProjectionComponent.test.tsx:371` pins the old truncation sentence and will carry the new one; the `liveRuntimeActivity.test.ts` and `reasoningBounds.test.ts` cases about the 8 KB bound pass as they are, since they assert the bound and the flag, not the label. The header label has no test of its own today because `reasoningSizeLabel` is private to the module; the test goes through `LiveRuntimeActivity` rendered with `renderToStaticMarkup`, as the neighbouring cases already do, and pins both a common block and a cut one.

## Not Done

- **Nothing is implemented.** No branch, no worktree, no commit of code. The Navigator asked for the record first.
- Not seen in the running app; when it is built, the falsifier is the proof.
- The bound itself does not change: 8,192 characters per block and 65,536 per turn stay as CR076 decided. This CR changes what the app says, not what it keeps.
- Whether the header should show a size at all, and whether "characters" should be spelled out or shortened to "chars", stay open. The Navigator chose the header to keep a measure, not to drop it.

## Falsifier

Open a thought that was cut: the note reads "This thought is longer than the app keeps, so only its beginning is kept.", the header reads "8.2k characters", and neither mentions a block limit in KB. Open a turn that reached the ceiling: the note reads "This turn's thinking already filled what the app keeps, so the rest was not kept." Open an ordinary thought of about 1,300 characters: the header reads "1.3k characters" and no note appears. If any of them still names a limit in KB, this CR reopens.

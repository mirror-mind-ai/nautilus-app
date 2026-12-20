[< Story](index.md)

# Delivery Story Plan - CV-019.DS-003

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposed on 2026-12-20, after DS-002 closed and the `main` was pushed. Nothing is built; four decisions are the Navigator's.

## Pull

The Navigator asked on 2026-12-20 for the guide to be planned, "starting with the pages for the questions the agent will receive
most". DS-002 left the measure to do it: of thirty questions, five are answered by the one chapter and twenty-four of the other
twenty-five are declined honestly. A declined question is a correct answer and a useless one; this story turns them into answers.

## Objective

Five chapters, each answering a theme of the questions, such that the runner's covered set grows from five questions to twenty-five
less the troubleshooting ones, every new chapter passes its questions in a fresh conversation, and nothing the chapters say outruns
a source that was read.

## Prepare

**Read on 2026-12-20, not run.**

- **"The questions the agent will receive most" has no data behind it.** There is no log of questions: the app keeps none of what a
  person asks of the agent in a form the manual can count, and it should not. The thirty questions were drawn by the assistant from
  Change Requests and release notes, which weigh what changed lately. The order below is therefore an argument, not a measurement:
  what a person must know before they trust the app (what stays on the machine) comes first, then what they do every day (Journeys
  and Conversations), then what they set up once (providers, voice, an image), then the Field.
- **Where the truth is.** For each question the acceptance file names its source. The recurring sources are `docs/product/`,
  `docs/privacy.md`, the code, and Change Requests. TS-1 of DS-002 showed that a source can be loose: `docs/privacy.md` said
  something the code did not. Each chapter is written from the code and the interface strings first, from a CR or a release note next,
  and any claim that rests on a document alone is marked so in the page's `covers:`.
- **What the shipped part may hold.** The manual carries no path of a person's machine, no credential custody detail beyond what the
  privacy page now says, and nothing copied from the Core's documentation (the design of CV-019). Q8's Windows path and Q30's
  boundary are the two places this bites.
- **What a chapter costs.** DS-001's chapter took one story with its channel; DS-002 showed a run is five minutes. A chapter is
  now: write from sources, add its questions to `covered.json`, run the thirty, read the judge's reviews. Chapters are small units.
- **The measure's known limits.** Q21 fails by design. The judge is a filter, so each chapter's covered questions are read by the
  Navigator once. One run per question is thin; two runs per chapter close it.

**Risks.**

- **A chapter that sounds right and is not.** The manual's own rule says what no test catches: a plausible sentence that became false
  without a covered file changing. A chapter's `covers:` header names its sources, and the story's gate includes the Navigator's
  reading of each.
- **The agent adding advice where a page ends** (Q5 of the final run). TS-1 is its first answer; whether it holds is measured on the
  chapters.
- **Q8 and Q30 want what the manual may not hold** (a Windows path; the Core's inside). They are written to what can be said.

## Scope

- Five chapters, as in the table of the index, each in `docs/manual/guide/` (and `reference/` where a page is a list: settings,
  paths per system).
- The skill's body learns its edge (TS-1), and its description is widened only where a covered question fails to reach it.
- `covered.json` grows chapter by chapter; each chapter's questions are Q-numbers already Settled.

## Non-Goals

- Troubleshooting pages (Q21 to Q25): DS-004.
- Technical pages (`technical/`): DS-005.
- Portuguese: DS-007.
- A Windows run to read the Windows paths: it needs a machine, and the chapters say what is known.

## Decisions for the Navigator

1. **Order of the chapters.** Recommendation: US-1 (what stays on my machine), US-2 (Journeys and Conversations), US-3 (providers and
   settings), US-4 (the Field), US-5 (the boundary), as argued above. If you know what people actually ask (the issues, the alpha
   users, your own), the order is yours: say it and it replaces mine.
2. **Granularity.** Recommendation: one page per theme, with a heading per question, so a question's answer is one section and the
   agent reads one file. Alternative: one page per question, which is more files for the agent to find and more to keep true.
3. **Who reads a chapter before it counts.** Recommendation: the Navigator reads each chapter once on GitHub after the runner passes
   it, since the judge only filters. This is the slowest step and the one that keeps the manual true.
4. **TS-1 as its own story.** Recommendation: yes, first, because it changes the skill every later measure depends on, and it is a
   few lines with a test.

## Child Work Packages

- CV-019.DS-003.TS-1, US-1 to US-5

## Gate

The Navigator has read each chapter; the thirty questions, run once with the judge at the story's close, show no covered question
searching the machine and no invented fact; a review does not block; Q21 still fails, by design.

## Simplified on 2026-12-20 (the Navigator)

"Estamos avançando muito devagar": the measure had become the work. From US-3 on, a chapter is checked by structure only
(`manualGuideStructure.test.mjs`: listed in the index and the skill, `covers:` files exist, links resolve, every alpha named has
release notes), its new questions run once without the judge, and the thirty run with the judge once, at the close of DS-003.
Reading the sources before writing stays the work itself. Q26 to Q29 were the first chapter written this way.

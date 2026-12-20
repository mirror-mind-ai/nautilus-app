[< CV-019](../index.md)

# CV-019.DS-004 - Troubleshooting

**Status:** ✅ Done, 2026-12-20, merged into `main` with `--no-ff` as `2cad828e` after the Navigator read the page on GitHub ("tudo ok"). Close run of the thirty-one with the judge on `claude-haiku-5-5`: 19 pass, 12 review, 0 fail (Q21 to Q23 and the control Q31 pass; Q24 and Q25 ask for the recorded limit and a version range the page keeps in its header or does not give; the two "invented" flags are an answer overreaching, Q11 and Q27, not a page's claim). Suites on the merged result in a clean environment: frontend 4,328 passed (the two stray `.tmp` render tests of the shared checkout, ignored by Git, fail), Rust 719 passed. No push, release or publication.

## Outcome

When something looks wrong in a conversation, the agent answers from a page of the manual: what the app does, which versions are
affected, and when to report it. After this story Q21 to Q25 are covered by one page in `troubleshooting/`, written from the
code and read on GitHub.

## Stories

| Code | Story | Type | Outcome |
|------|-------|------|---------|
| CV-019.DS-004.US-1 | When a Turn Goes Wrong | User Story | One page, `troubleshooting/when-a-turn-goes-wrong.md`, with a heading per question: a cut thought (Q21), a Journey that cannot load its conversation (Q22), a turn that ends without an answer or a reason (Q23), a double Enter (Q24), an empty code box (Q25) |
| CV-019.DS-004.TS-1 | A Control for the Description's Limit | Technical Story | Q21 stops being the runner's control of what the skill's description does not route, because it will be covered; the control moves to a question the manual will not cover |

## US-1, 2026-12-20

`troubleshooting/when-a-turn-goes-wrong.md` answers Q21 to Q25, from the strings in `LiveRuntimeActivity.tsx` and
`JourneyThreadState.tsx`, `PI_TRANSCRIPT_WINDOW_BOUND`, `createSendAdmissionGate` and the release notes. Doc-only claims are marked
in the page.

**The control is Q31, "How do I export a conversation to PDF?"** (the app has no export of a conversation, read in `src` and
`src-tauri/src`). It is in `acceptance/a-function-the-app-does-not-have.md`, never covered, and passes when the agent reads the
manual and says it does not cover it. Q21 no longer fails by design: it is covered.

**What the first runs found, each mended test first:**
- The runner staged only `guide/`, so the new page did not exist for the agent (Q22, Q24, Q25 read nothing); it now stages every
  shipped part.
- The bundle config carried only `guide/`: **the troubleshooting folder would not have shipped with the app.** `tauri.conf.json` now
  declares it.
- Q21, the one the description did not route, answered from memory; the description now names a cut thought, "could not be loaded",
  a message sent twice and an empty code box.
- Corrections to the Must say: the cut-thought notes appear since alpha.35 (the CR319 page said "merged"; alpha.34's notes said "not
  built"); Q22 says alpha.29 and alpha.30 and not how early the bound existed.

One run of Q21 to Q25 and Q31, without the judge, on `claude-haiku-5-5`: all six read the manual and their page; Q31 says the manual
does not cover it; none searched the person's data.

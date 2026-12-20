[< Story](index.md)

# Delivery Story Plan - CV-019.DS-004

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposed on 2026-12-20, after DS-003 closed and `main` was pushed (`74ab7a05`). Nothing is built.

## Objective

Cover Q21 to Q25 with one page, under the measure the Navigator simplified on 2026-12-20: read the sources, write the page, check
it by structure, run its five questions once without the judge. The judge runs once more at the close of the capability's next
story that touches the page, not here.

## Prepare

- **One page, not five.** The five are one theme (something looks wrong), each with a version that fixed it or a rule. A heading per
  question, as in the guide. The directory `troubleshooting/` is already required by the bundle test and ships empty.
- **Sources, in the order the chapters follow:** code and interface strings first, then the CRs and the release notes.
  - Q21: CR319 (the notice a cut thought carries: read its words in the code; which alpha carries it, from the release notes, since
    the CR page says merged and validated in a dev build and alpha.34's notes say "not built").
  - Q22: CR307 and the notes of alpha.30 (the 256 MiB bound, the two-pass read; CR307 was validated in production only, and the
    notes say it reopens if Nautilus App still does not open).
  - Q23: RS025 (closed), CR159 and CR160; the criterion, not a list of endings.
  - Q24: CR313 and `createSendAdmissionGate` (alpha.32); its limit (proven by tests and the Navigator's use, not driven in a
    running app by the assistant) goes in the page's header, not in the answer.
  - Q25: CR312, CR314, CR315, CR359 and the alphas whose notes name them (32, 34, 34, 38).
- **Claims resting on a document alone** are marked in the page header, as in the guide.
- **The Must say of each question** is corrected from the code where the code disagrees, and cut of what a person cannot read
  (CR numbers, "validated in a dev build"), in the same commit that records it.

## The one decision

Q21 is, today, the runner's one deliberate failure: a question whose answer the manual does not hold, which shows the skill's
description does not route beyond the manual. Covering it ends that control. TS-1 replaces it with another question the manual will
not cover (for example one about a feature the app does not have), so that "the agent says it does not know" stays measured. The
Navigator chooses the replacement question, or says to drop the control.

## Order and size

US-1 is one sitting: the sources are five small files, the page about a screen long. TS-1 is a few lines of `covered.json` and the
runner's expectation, with its test first. The close is the merge of the branch `cv-019-ds-004-troubleshooting` after the
Navigator reads the page on GitHub, with the suites on the merged result.

## Non-Goals

No Windows path (nothing in this story needs one). No repair steps beyond what the code or a release note says. No new CR for a
bug found on the way: it is recorded and shown to the Navigator.

## Gate

The Navigator has read the page; Q21 to Q25 read the manual and their page in one run, none searching the person's data; the
control question still fails, by design; suites green on the merged result.

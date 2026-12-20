[< Story](index.md)

# CV-019.DS-003.TS-1 - The Skill Stops at the Manual's Edge

**Status:** built on branch `cv-019-ds-003-the-user-guide`, awaiting the story's merge.

**Why.** In the final run of DS-002, Q5 was answered right from the page and then the agent added "reopen the app from Applications"
(against the note it had just quoted) and an offer to read the app's logs. The skill's body forbade answering from memory when no page
covers a question; it did not forbid adding to a page that does.

**What.** `docs/manual/_skill/SKILL.md` now says: when a page covers the question, answer what it says and stop; add no step, advice or
offer the manual does not hold; where the page ends, say the manual does not say more; offer to investigate only when no page covers
the question. Red test first (`manualSkill.test.mjs`), then the text (`f72e1008`).

**Measured on `claude-haiku-5-5`, two runs of the thirty after the change:** 25 and 28 pass. In neither did Q5 add advice or an offer;
its one review in the first run lists points of the page the answer left out, the other kind of difference. Two samples show the habit
did not return, not that it cannot; the chapters of DS-003 are measured with the rule in force.

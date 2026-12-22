[< Parent](../index.md)

# CV-015.DS-004.US-1 - Read What a Persona Has Lived With Me

**Status:** 🟠 Implemented: revision built on 2026-12-22 on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation (`f0a5a9c1`)
**Type:** User Story

---

## User Story

In order to know where a Role has been with me without asking it,
As the Navigator,
I want to read a persona's journal in its place,
So that its passages, kept at its desk in its voice, are in front of me beside its conversation.

## Outcome

Built in the first round (`c6505db1`) and validated: the Journal draws the desk's `journal.md` as written, with the date
the file changed, and reads it again when a turn of the persona ends and on Reload. The revision lightens its bar: Reload is
the ↻ icon the Briefing and Memory use, and Open desk folder goes, since the header's folder link opens the desk (D4). It
is shown only while the Field Chamber is on. The manual's journal question takes the change. Beside it, the Memory
position stands ready for what Mirror learns with the persona, and says it is coming soon until that data is read (D10,
as the Navigator corrected it).

## Acceptance Behavior

```text
Given the Strategist's Journal
When the Navigator looks at its bar
Then there is the ↻ icon and no Open desk folder

Given the Strategist's Memory
When the Navigator opens it
Then it says it is coming soon, with the appendix's words

Given a Strategist turn that adds a passage
When the turn ends
Then the Journal shows it without Reload
```

## Scope

- The Journal's bar, its gate by the chamber, the Memory's coming soon, the manual's line and its pair.

## Out Of Scope

- Editing the journal. Reading a persona's memories. The Working Agreement's words.

## Validation

Vitest on the views; the Navigator's steps 1, 5, 8 and 12.

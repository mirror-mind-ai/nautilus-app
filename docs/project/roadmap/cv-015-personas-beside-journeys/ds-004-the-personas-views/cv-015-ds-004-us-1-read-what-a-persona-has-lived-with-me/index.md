[< Parent](../index.md)

# CV-015.DS-004.US-1 - Read What a Persona Has Lived With Me

**Status:** 🟠 Implemented on 2026-12-22 (plan and mockup approved the same day) on the branch `cv-015-ds-004-the-personas-views`, waiting for the Navigator's validation
**Type:** User Story

---

## User Story

In order to know where a Role has been with me without asking it,
As the Navigator,
I want to read a persona's journal in its place,
So that its passages, kept at its desk in its voice, are in front of me beside its conversation.

## Outcome

In the dev app, the Strategist's Journal draws its desk's `journal.md` as written, with the date the file changed, reads
it again when a Strategist turn ends and on Reload, and opens the desk's folder; a persona without a desk, or with a gone
one, says so with the appendix's words. The manual's question "What is a persona's journal?" is written with its
Portuguese pair.

## Acceptance Behavior

```text
Given the Strategist's desk with a journal
When the Navigator opens its Journal
Then the file is drawn as written, with the date it changed

Given a Strategist turn that adds a passage
When the turn ends
Then the Journal shows it without Reload

Given a persona without a desk
When the Navigator opens its Journal
Then it says there is no desk yet and offers Start and set up
```

## Scope

- The Journal view, its states, its reading after a turn, the manual's question and its pair.

## Out Of Scope

- Editing the journal. The Working Agreement's words.

## Validation

Vitest on the view; the Navigator's steps 1 to 3 and 8.

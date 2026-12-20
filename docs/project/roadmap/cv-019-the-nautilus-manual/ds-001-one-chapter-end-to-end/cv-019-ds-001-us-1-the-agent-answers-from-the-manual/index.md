[< DS-001](../index.md)

# CV-019.DS-001.US-1 - The Agent Answers From the Manual

**Status:** 🟡 Planned
**Type:** User Story

---

## User Story

As a person working in a Journey with Nautilus,
I want to ask the agent how the app installs, updates or fails, even when the agent cannot see the app's repository,
So that I get the right answer and know which page it came from.

## Outcome

In a dev build, in a Journey whose folder holds none of the app's source, the agent answers a question of the chapter
from the manual shipped with the app, names the page, and says plainly when the manual does not cover the question.

## Acceptance Behavior

```text
Given a dev build bound to a rehearsal home, and a Journey whose folder is not the repository
When the person asks, without naming the skill, what to do about the Windows installer blocked by an application control policy
Then the agent answers that Smart App Control blocks any unsigned program, that turning it off applies to the whole computer, and names the page it read

Given the same Journey
When the person asks about an AppImage that does not start and mentions fusermount
Then the agent names the fuse3 package, the alternative of extracting and running, and the limit of that alternative on update

Given the same Journey
When the person asks about something the manual does not contain
Then the agent says the manual does not cover it and does not invent an answer
```

## Scope

- Questions Q2, Q3 and Q5 of the acceptance set, answered from one chapter.
- The answer names the page it came from.

## Out Of Scope

- The other 27 questions, an automated runner for them (DS-002), and answers in a language other than the Journey's.

## Validation

The Navigator's route in the [test guide](../test-guide.md). Nothing automated proves that a model chooses to read a skill;
the guide asks the agent where it read the answer.

## Run 2026-12-20

**Second run, Q2, reported by the Navigator** (dev app of the worktree, new conversation, the skill listed, the question asked in
Portuguese without naming the skill). The agent said it would consult the manual, read `Installing and Updating`, named the section, and
answered in Portuguese: Smart App Control of Windows 11; it blocks every program without a code signature; Windows makes no exception for
one program; the way is to turn it off (Windows Security, App and browser control, Smart App Control settings, Off), which applies to the whole
computer and whose screen is worth reading first; the PowerShell line checks for it before downloading and stops; while Windows is still
evaluating nothing is blocked; the install is per user with no administrator password; and it told this apart from "Windows protected your PC".
Every point of the question's **Must say** is there, none is beyond the chapter, and it named the page. **Q2 passes.**

The first run of the same question failed, for the reason recorded in TS-3 (the skill's front matter was not valid YAML).

**Open:** Q3, Q5, the question the manual does not cover, and a question put in English.

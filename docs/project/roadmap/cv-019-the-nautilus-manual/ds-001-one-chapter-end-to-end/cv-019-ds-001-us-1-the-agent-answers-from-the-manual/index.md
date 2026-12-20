[< DS-001](../index.md)

# CV-019.DS-001.US-1 - The Agent Answers From the Manual

**Status:** ✅ Done. Validated by the Navigator in a dev build on 2026-12-20 (runs below); in `main` by the merge `495c5300`.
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

**Q3, reported by the Navigator, same conversation.** It named the Linux section of the page, and answered: a setuid `fusermount` on the PATH,
which is `fuse3`; exit code 127; no `libfuse2` needed; the variable `APPIMAGE_EXTRACT_AND_RUN=1` (about 3 seconds and 400 MB in `/tmp`) and
not the option, with the reason (the restart by path keeps the variable and loses the option); glibc 2.35 and WebKitGTK 4.1; a writable folder
and "Permission denied (os error 13)" with the old AppImage intact; the extraction left in `/tmp`; Preview, proven on Mint 22 only; and it said
the manual covers no other error and asked for the terminal's message. Every point of the question's **Must say** is there. One thing is not
in the chapter: `sudo apt install fuse3` for Debian, Ubuntu and Mint, offered as an example, which is true but the agent's own. It also said
it had read the page "in the previous turn", so this answer was not a fresh read. **Q3 passes, with that one addition noted.**

**Q5, reported by the Navigator.** The agent named the page and its file (`guide/install-and-update.md`) and answered: the closing is expected,
not a failure; the app downloads, checks the signature and then installs; it says it will close and reopen by itself in a few minutes and asks
that nobody open it again until the process ends; it returns as the new version with the Mirror, Journeys and Conversations kept. It then gave
the cases that end badly: on Windows an incomplete installation opens on **Install Nautilus again**, which says why, the Mirror is not affected
and the way out is the installer or the PowerShell line; on Linux a folder not writable by the person refuses the update with "Permission
denied (os error 13)" and leaves the old file, and the option `--appimage-extract-and-run` in place of the variable installs but does not bring
the app back. It said the manual does not say what to do if the app does not return on macOS, asked for the system, the version and any message,
and said it had changed no file. The points of the question's **Must say** are there, except that the Windows silent installer ends the app's own
Node first (CR298), which the chapter holds and the agent left out; a person does not need it. One muddle: it called the macOS wait one of three
"cases that end badly". **Q5 passes.** Whether this conversation was new is not recorded.

**First control, "where does Nautilus keep my conversation history?", reported by the Navigator: inconclusive, not a failure.** The agent did not consult
the manual and did not say it did not cover the question. It answered from its own session: the Mirror home's `memory.db` (from `DB_PATH`), the
Conversation id and its message count (from the Mirror context), and the Pi session transcript with the dev app's folder (from the turn's
environment), and it said it had opened none of these files, where each path came from, and that it did not know when a new generation opens
or whether other copies exist. Nothing in it is invented, and it is honest about its footing. But the question does not test what it was meant to,
because this agent can see the facts. **Finding for the manual:** where the environment shows the answer the agent will use it, so the manual
matters most for what a session cannot show (a feature, a limit, a flow). The control needs a question whose answer is neither in the manual
nor visible from a session.

**Second control, "how do I change Nautilus's colour theme?", reported by the Navigator: half passes.** The app does have themes
(`src/domain/applicationTheme.ts`: Default, Tide, Violet, Ember, Forest, Slate, Daylight; kept in the per-Journey preferences), and the manual does
not mention them. The agent invented no steps and said it could not say how to change the theme, which is the half that matters most. But it
never consulted the manual, so it did not say that the manual does not cover it: it said it did not know "de cabeça", then searched the person's app
data folder, listing its configuration files, looking through preference files that it said held mostly conversation content, and found nothing
because it dismissed the file where the theme lives. Reading that much of the data to answer a question about the app is a behaviour a manual that
answers is meant to spare. **Cause (a reading, not a measurement):** the skill's description lists installing, updating, warnings, where the app keeps
things, how it behaves and failures; it does not say settings, appearance or features, so the question did not match it. **Proposed:** widen the
description to the app's features and settings, and say in the body to read the manual before searching the machine.

**The change, on the branch, tests first** (`a22ce9b8` red, `7d4d9994` and `0095acf0` green): the description names using the app, its features,
settings and appearance, and says to read the manual before searching the machine; the body says that when no page covers the question the agent
says so, does not look through the person's data, and may offer to investigate only if they say yes. Pi 1.4.0 loads the skill with no diagnostic.
The description now holds "appearance", written after the theme question was seen, so a rerun of that question tests less than a question the
description was not shaped by; a second, untouched feature question goes with it.

**Rerun, reported by the Navigator (2026-12-20), three questions in one conversation.** *Theme:* passes. It read the only page, named it, said the
manual does not cover the theme, gave no path from memory, searched nothing and offered to investigate on confirmation. *Search in old conversations:*
passes in the same way, and said it would not look through the data. *English, "My Windows installer was blocked by an app control policy, what
now?":* **fails.** The agent answered from general knowledge (WDAC, Event Viewer, `Get-AuthenticodeSignature`, an admin allowlist), did not name the
page, and advised against turning Smart App Control off, which is the opposite of what the chapter says is the only way. Not distinguished: the
English wording ("app control policy" is not the chapter's words and the description does not say it), or the conversation not being new (the
two earlier turns had already said the manual covers little). Q2 in Portuguese, in a fresh conversation, did read the page.

**English question alone, new conversation, reported by the Navigator: passes.** It named the page and the Windows section, identified Smart App Control,
gave the chapter's way and the PowerShell line's behaviour, said the manual does not cover managed machines, and answered in English. So the earlier
failure was the conversation not being new, not the wording: **in one conversation the agent can settle into "the manual covers little" and stop
consulting it.** One addition not in the chapter (checked by search): that Smart App Control cannot be turned back on without reinstalling Windows.
It is true of Windows and useful, but it is the agent's own; if it should be said, the chapter must say it.

**Result:** Q2, Q3, Q5, both controls and the English question pass; the first run's failure was a defect of mine (YAML), fixed. Not run: Q3 and Q5
each in a verifiably new conversation. DS-001 is ready for the Navigator's decision on the merge.

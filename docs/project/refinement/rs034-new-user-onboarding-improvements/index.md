[< Refinement Workbench](../index.md)

# RS034 - New User Onboarding Improvements

**Status:** reopened 2026-12-31 for CR441 (captured, nothing built); before that, closed on the Navigator's word (2026-12-29), every CR done; Settings turn done (CR427, merged as `c867d94d`; CR437, merged as `6f6ddddd`; not released); Turn 5 done (CR435, merged as `4efcadb7`, not released); Turn 1 done (CR369, CR370, CR434); Turn 4 done (CR404 and CR420, merged as `7062a5f9`, not released); Turn 3 done (CR440, with CR438, CR439 and CR429, merged as `cc0547c1`, not released); CR435 captured, its own turn; CR405 and CR406 dismissed (CR405 into CR440).

## Framing

Retitled by the Navigator on 2026-12-21: the story is now about improving the first experience of a new user. The three CRs below that are about Mirror homes stay, since a person's first decision is which Mirror to open, and three new CRs were added for what a new person meets next: the Journey a new Mirror starts with, the setup of a Journey and the canvas of a Journey just created. CR404 to CR406 follow CR403, the last number taken after the refinement directories and every branch were listed.

The story was opened on 2026-12-19 as "Mirror Home Fixes and Improvements". Opened by the Navigator on 2026-12-19: "Vamos criar uma nova RS para questoes associadas ao Mirror Home". It gathers the changes about which Mirror home the app opens and how a person comes to it: adopting a home that lives in WSL (CR364, moved here from RS016), adding another Mirror from inside the app (CR369) and remembering the Mirrors opened so as to switch between them (CR370). CR369 and CR370 were captured on 2026-12-15 in RS016, from the same conversation, and CR370 follows CR369. The numbering follows CR379, the last one taken after the refinement directories and every branch were listed.

## How the Navigator and the Agent Work This RS (agreed 2026-12-28)

The Navigator approved the [scope analysis](scope-analysis.md) and set the order of its turns (the grouping after Turn 4 was revised on 2026-12-29: CR405 is dismissed into CR440; CR427 with CR437 is one Settings turn; CR435 is its own turn, and the order of those two is not set): **Turn 1** (CR369 and CR370), **Turn 3** (CR406 with CR405's walk), **Turn 4** (CR404 and CR420), **Turn 2** (CR427). Every turn follows the way of working RS045 set on 2026-12-26:

1. **The Navigator commands the start of a turn.** The agent explains the content and scope of the turn's CRs, from what it read in the code, and asks the open decisions, with a recommendation for each.
2. **The Navigator answers the decisions and commands the implementation.** Nothing is built before that.
3. **The agent implements** on one branch for the turn, in its own worktree under `~/.cache/`, cut from `origin/main`: tests first and seen failing, the full suite and build in a clean environment, one commit per CR. No push, release or publication. It ends by opening the validation.
4. **The validation is step by step**, one step per message, starting with the exact command that opens the dev app from the worktree and the home it is bound to (never the production home). A step that fails is fixed and repeated before the next.
5. **When the Navigator says it is validated, the agent closes the turn's CRs:** one merge commit (`git merge --no-ff`) whose English message says why the CRs exist, each CR recorded `done` citing that commit, the manual in English and Portuguese in the same change, the canvas redrawn, the Stage rewritten. If the merge conflicts or the suite fails on the merged result, the CRs do not close and the Navigator is told. The merge implies no push.
6. **The next turn starts only when the Navigator commands it.**

Two turns depart from that shape at their start. Turn 3 begins with a walk the Navigator and the agent take together in a rehearsal home, and is built only after. Turn 4 begins with a conversation and no build; if its answer is the Core, it ends in a request to the Journey `mirror-core` and its build waits for the Core release and a new pin.

**Turn 1's decisions (the Navigator, 2026-12-28), the agent's recommendations accepted:** adding or switching a Mirror is refused with a sentence while a turn runs; the list of Mirrors is written when a home is bound and on every start, so a Mirror bound earlier appears by itself; a desk proposed from now on for a Mirror with no desk yet goes in `~/Mirror Personas/<the home's folder name>/<id>`, and existing desks are untouched.

## Scope Analysis

[Request to the Mirror Core, C14](core-request-c14.md), 2026-12-28, a draft not sent: My Mirror and the Mirror Guide in a new home, for CR404 and CR420.

[Scope analysis and grouping into implementation turns](scope-analysis.md), 2026-12-28: the seven CRs side by side, what ties them, four proposed turns and what blocks each. A proposal, not an order.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 364 | [CR364](cr364-adopt-a-mirror-home-that-lives-in-wsl.md): Adopt a Mirror Home That Lives in WSL | done | moved from RS016; released in alpha.40; validated in production, closed on the Navigator's word on 2026-12-19 |
| 369 | [CR369](cr369-add-another-mirror-from-inside-the-app.md): Add Another Mirror from Inside the App | done, merge `f89b2424` (Turn 1, 2026-12-28) | moved from RS016; validated in the dev build |
| 370 | [CR370](cr370-remember-the-mirrors-opened-and-switch-between-them.md): Remember the Mirrors Opened and Switch Between Them | done, merge `f89b2424` (Turn 1, 2026-12-28) | moved from RS016; follows CR369 |
| 404 | [CR404](cr404-change-the-journey-a-new-mirror-starts-with.md): Change the Journey a New Mirror Starts With | done (7062a5f9) | decided 2026-12-28: the first Journey is My Mirror, in the person's language, with one button, How do I Start; built on `rs034-turn-4`, awaiting validation |
| 405 | [CR405](cr405-improve-how-a-journey-is-set-up.md): Improve How a Journey Is Set Up | dismissed | incorporated into CR440 on 2026-12-29, on the Navigator's word; the walk named the friction |
| 406 | [CR406](cr406-draw-a-first-canvas-in-a-journey-just-created.md): Draw a First Canvas in a Journey Just Created | dismissed | incorporated into CR405 on 2026-12-28 |
| 420 | [CR420](cr420-start-every-new-mirror-with-the-mirror-guide.md): Start Every New Mirror With the Mirror Guide | done (7062a5f9) | decided 2026-12-28: seeded by the Core and fixed in My Mirror; text in English with a language rule; built on `rs034-turn-4`, awaiting validation |
| 427 | [CR427](cr427-import-and-export-model-intents-in-settings.md): Import and Export Model Intents in Settings | done (c867d94d), Settings turn, first slice, 2026-12-29 | what an import does with clashing intents and with models this machine lacks is not decided |
| 429 | [CR429](cr429-use-a-journeys-own-icon-as-its-image-in-one-step.md): Use a Journey's Own Icon as Its Image in One Step | done | closed with CR440 | moved from RS037 on 2026-12-29; the setup prompts ask the agent to say which icon to choose |
| 435 | [CR435](cr435-one-name-for-the-person-in-the-first-run-and-in-settings.md): One Name for the Person, in the First Run and in Settings | done (4efcadb7) | Turn 5, 2026-12-29: the name asked once, the folder name under More options, the name told to the Mirror's identity and kept in Settings; not released |
| 440 | [CR440](cr440-the-first-run-walk-journey-and-persona-creation.md): The First-Run Walk: Journey and Persona Creation and Setup | done | merged as `cc0547c1`; the walk's findings, absorbing CR438, CR439 and CR429 |
| 439 | [CR439](cr439-the-first-screen-shows-only-the-start-button.md): The First Screen Shows Only the Start Button | done | closed with CR440 | asked 2026-12-29: hide the sidebar until the first message, deduced state, no stored flag |
| 438 | [CR438](cr438-the-first-setup-screen-of-a-journey.md): The First Setup Screen of a Journey | done | closed with CR440 | asked 2026-12-29: after the prompt goes to the composer, the buttons that show are of little use and nothing says what the prompt is or what the person should do |
| 437 | [CR437](cr437-delete-a-mirror-home-on-purpose.md): Delete a Mirror Home on Purpose | done (6f6ddddd), Settings turn, second slice, 2026-12-29 | asked on 2026-12-29: no action in the app deleted a Mirror home; validated by the Navigator in the dev build |
| 434 | [CR434](cr434-let-a-mirror-be-made-in-the-terminals-folder.md): Let a Mirror Be Made in the Terminal's Folder | done, merge `f89b2424` (Turn 1, 2026-12-28) | the rule that refused `.mirror-minds` for creation is out of the host; the development build still refuses it, 2026-12-28 |

CR364 gave the app an answer for a home it cannot open in place. CR369 and CR370 are the two halves of holding more than one Mirror in the same installation: to make a second one, and to go back to the first.

[< Refinement Workbench](../index.md)

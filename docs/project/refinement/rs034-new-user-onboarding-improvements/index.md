[< Refinement Workbench](../index.md)

# RS034 - New User Onboarding Improvements

**Status:** active, eight CRs captured (CR369, CR370, CR404, CR405, CR406, CR420, CR427, CR434); CR364 is done

## Framing

Retitled by the Navigator on 2026-12-21: the story is now about improving the first experience of a new user. The three CRs below that are about Mirror homes stay, since a person's first decision is which Mirror to open, and three new CRs were added for what a new person meets next: the Journey a new Mirror starts with, the setup of a Journey and the canvas of a Journey just created. CR404 to CR406 follow CR403, the last number taken after the refinement directories and every branch were listed.

The story was opened on 2026-12-19 as "Mirror Home Fixes and Improvements". Opened by the Navigator on 2026-12-19: "Vamos criar uma nova RS para questoes associadas ao Mirror Home". It gathers the changes about which Mirror home the app opens and how a person comes to it: adopting a home that lives in WSL (CR364, moved here from RS016), adding another Mirror from inside the app (CR369) and remembering the Mirrors opened so as to switch between them (CR370). CR369 and CR370 were captured on 2026-12-15 in RS016, from the same conversation, and CR370 follows CR369. The numbering follows CR379, the last one taken after the refinement directories and every branch were listed.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 364 | [CR364](cr364-adopt-a-mirror-home-that-lives-in-wsl.md): Adopt a Mirror Home That Lives in WSL | done | moved from RS016; released in alpha.40; validated in production, closed on the Navigator's word on 2026-12-19 |
| 369 | [CR369](cr369-add-another-mirror-from-inside-the-app.md): Add Another Mirror from Inside the App | captured | moved from RS016; waiting for selection, Driver and Delivery decisions |
| 370 | [CR370](cr370-remember-the-mirrors-opened-and-switch-between-them.md): Remember the Mirrors Opened and Switch Between Them | captured | moved from RS016; follows CR369 |
| 404 | [CR404](cr404-change-the-journey-a-new-mirror-starts-with.md): Change the Journey a New Mirror Starts With | captured | the Journey comes from the Core's template, `personal-growth`; which one is the Navigator's to say |
| 405 | [CR405](cr405-improve-how-a-journey-is-set-up.md): Improve How a Journey Is Set Up | captured | the friction is not yet named |
| 406 | [CR406](cr406-draw-a-first-canvas-in-a-journey-just-created.md): Draw a First Canvas in a Journey Just Created | captured | content and writer not decided |
| 420 | [CR420](cr420-start-every-new-mirror-with-the-mirror-guide.md): Start Every New Mirror With the Mirror Guide | captured | where it is seeded (Core template or an app step) not decided; text to be generalized |
| 427 | [CR427](cr427-import-and-export-model-intents-in-settings.md): Import and Export Model Intents in Settings | captured | what an import does with clashing intents and with models this machine lacks is not decided |
| 434 | [CR434](cr434-let-a-mirror-be-made-in-the-terminals-folder.md): Let a Mirror Be Made in the Terminal's Folder | built in Turn 1, waiting for validation | the rule that refused `.mirror-minds` for creation is out of the host; the development build still refuses it, 2026-12-28 |

CR364 gave the app an answer for a home it cannot open in place. CR369 and CR370 are the two halves of holding more than one Mirror in the same installation: to make a second one, and to go back to the first.

[< Refinement Workbench](../index.md)

[< RS040](index.md)

# CR393: Call the Extensions Chambers in Settings

**Status:** done 2026-12-20; merge `fdbd0779` (code `6358d4df`)
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `cr393-chambers-in-settings`, worktree `~/.cache/nautilus-cr393`
**Requested:** on 2026-12-19, when the Navigator opened RS040: rename the extensions in Settings to chambers; a Journey is a chamber with different views (field, canvas, memory).

## Friction

Settings has a tab called Extensions with one switch for the Agentic Field and one for the Agent Canvas (`ExtensionsSettings.tsx`, `SettingsTabList.tsx`, `appExtensions.ts`). The Navigator's concept is the chamber: the Journey is one chamber, and Field, Canvas and Memory are views of it. The name of the settings tab and its switches say something else.

## What Is Known

Read in the code on 2026-12-19, not run.

- The word is already in the product principles: the app "should grow by vertical semantic chambers" and reveals the current chamber (`docs/product/app-principles.md`). It was used for the site too (CV-013.DS-006). It has no definition in the app yet.
- The switches are stored as `AppExtensions` (`agentField`, `agentCanvas`), persisted state whose names are not the label.

## Decided (Navigator, 2026-12-19)

In the exploration recorded in [RS040](index.md#the-model-navigator-2026-12-19): a chamber is a capacity the app has grown, and chambers are always chambers of a Journey; the Journey is the field where they grow, not a chamber. The first chamber is Maps, with the views Briefing, Field, Canvas and Memory. So the Settings tab lists chambers, today only Maps, and the switches are for the views inside it. Personas and identity are not chambers and do not appear there.

## Not Known

Whether the Briefing has a switch at all, since the agent reads it every turn (CR401); whether the stored keys are renamed or only the labels (the persisted names are state, as the tab ids are); how the definition reaches the product principles, the documentation and the site, whose chambers were the framework's concepts.

## To Plan When It Is Pulled

Write the decided definition in `docs/product/app-principles.md` first. Then the Settings tab, named Chambers, with the Maps card and its views, test first, keeping the stored keys unless a migration is chosen.

## Decided when it was pulled (Navigator, 2026-12-20)

In Settings the person turns a whole chamber on or off, today only the **Journey Chamber**; inside, the system keeps a switch per view, so the choice can later be widened to single views without a new model. The chamber is named Journey Chamber in Settings (the RS040 model's working name was Maps; CR395 dropped Maps from the tab row). This answers the open questions: the Briefing and the Memory have no switch of their own in Settings, and they hide with the chamber.

## Built (2026-12-20)

- `src/domain/appChambers.ts`: `AppChambers = { journey: { on, views: { artifacts, canvas, memory, briefing } } }`. A view is shown while its chamber and its own switch are on; turning the chamber off and on keeps the views' switches. Each switch falls back to its default on its own.
- **Default off, every view's own switch on (Navigator, 2026-12-20).** The agent first built it on by default, so Memory and Briefing would stay reachable; the Navigator chose the opposite, since many functions for someone starting out make the onboarding heavier. A person begins with the Conversation alone; turning the chamber on shows all four views at once. Consequence to know: with the chamber off the Memory and the Briefing are reached only after turning the chamber on.
- **Whoever had the Field or the Canvas on keeps the views (Navigator, 2026-12-20).** The old `extensions` key is read once, only while `chambers` does not exist: with either `agentField` or `agentCanvas` on, the chamber comes up on with every view; otherwise it is off. From the next save the old key is gone. The old per-view choice (Field on, Canvas off) is not carried over: the views' switches have no control yet, so a hidden view could not be brought back.
- Settings › Extensions became Settings › **Chambers** (tab id `chambers`, not remembered across launches, as CR175's ids changed with their contents): an introduction and one card, Journey Chamber, naming its views, with one On/Off switch. No per-view switch is drawn.
- With the chamber off only the Conversation remains, so the tab row is not drawn (CV-012.DS-001's rule); the ⋯ menu's View Journey Memory… shortcut, which CR394 had kept, was removed for good (Navigator, 2026-12-20), so the Memory is reached by its tab alone; a Journey document opens in the Field only while the Field is shown.
- The definition of a chamber was written in `docs/product/app-principles.md`.
- `ExtensionsSettings.tsx` and `appExtensions.ts` were removed; the tests that spoke of extensions read the views' switches through a fixture.

Suite: 483 files, 4184 tests; `tsc` and build passed. Not seen running by the agent.

## Closed (2026-12-20)

Closed on the Navigator's word after he validated the chamber in Settings and asked for three changes during validation, all built before closing: the chamber off by default, kept on for whoever had turned the Field or the Canvas on, and the Memory shortcut removed from the ⋯ menu. Merged into `main` with `git merge --no-ff` as `fdbd0779`. The suite passed on the merged result (488 files, 4209 tests) on the second run; the first run hit three known 5-second timeouts under load, in the route end-to-end test and two development-home tests, which passed on rerun. The build passed.

Not reported as seen by the Navigator in this closing: the migration of a file saved before chambers (a person with the Field or the Canvas on), the compact layout with the chamber on, and the light themes. The tab ids persisted for Settings are not remembered across launches, so the rename of `extensions` to `chambers` costs nothing stored.


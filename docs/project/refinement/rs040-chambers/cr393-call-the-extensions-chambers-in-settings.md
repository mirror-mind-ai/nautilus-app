[< RS040](index.md)

# CR393: Call the Extensions Chambers in Settings

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** small, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

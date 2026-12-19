[< RS040](index.md)

# CR395: Name and Group the Views of the Journey Chamber

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator opened RS040: rename the views to Journey Field and Journey Canvas, and find a way to group them visually: Field and Canvas belong to the Journey chamber.

## Friction

The tabs read Agentic Field and Agent Canvas, and sit in one row with Conversation and Ariad. Nothing says that Field, Canvas and (with CR394) Memory are views of the same thing, the Journey.

## What Is Known

Read in the code on 2026-12-19, not run.

- The labels live in `OperationalWorkspaceSwitcher.tsx`, with ids that are persisted and must not change; the same names appear in Settings, in `JourneyLevelCard.tsx` (the description of the Agentic Field) and in documentation.
- The Navigator's names are Journey Field and Journey Canvas. The Journey Memory view comes from CR394.

## Not Known

How the group is drawn (a heading over the tabs, a shared background, a separator, a second row); where Conversation and Ariad stand against the group, since the Navigator named only the Journey chamber; how it holds in the narrow layout; whether the old names stay in the places that cite them or change with these.

## To Plan When It Is Pulled

Draw two or three ways in the dev app and let the Navigator choose, then the labels and the grouping, with the tests that read the tab list. Depends on CR393 for the word and on CR394 for the third view.

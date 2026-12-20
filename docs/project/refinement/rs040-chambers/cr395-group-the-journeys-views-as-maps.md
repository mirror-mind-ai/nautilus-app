[< RS040](index.md)

# CR395: Group the Journey's Views as Maps

**Status:** done 2026-12-20; merge `1bbba8ee` (code `b65b7246`)
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `cr395-journey-views-as-maps`, worktree `~/.cache/nautilus-cr395`
**Requested:** on 2026-12-19, when the Navigator opened RS040: rename the views to Journey Field and Journey Canvas, and find a way to group them visually: Field and Canvas belong to the Journey chamber.

## Friction

The tabs read Agentic Field and Agent Canvas, and sit in one row with Conversation and Ariad. Nothing says that Field, Canvas and (with CR394) Memory are views of the same thing, the Journey.

## What Is Known

Read in the code on 2026-12-19, not run.

- The labels live in `OperationalWorkspaceSwitcher.tsx`, with ids that are persisted and must not change; the same names appear in Settings, in `JourneyLevelCard.tsx` (the description of the Agentic Field) and in documentation.
- The Navigator's names are Journey Field and Journey Canvas. The Journey Memory view comes from CR394.

## Decided (Navigator, 2026-12-19)

The request named the views Journey Field and Journey Canvas and grouped them under a Journey chamber. The exploration of the same day changed the frame ([RS040](index.md#the-model-navigator-2026-12-19)): the Journey is the field, named by the sidebar and the header, so the group takes the name of the chamber, **Maps**, and its views take short names.

- The row reads: Conversation, apart, as the passage; then the caption Maps over its views, Briefing, Field, Canvas, Memory, in that order.
- The row of views is always visible, so a view is one click from the Conversation, as today.
- Maps is a caption, not a tab, while it is the only chamber; when a second chamber arrives it becomes a tab in a row of chambers, and the row beneath shows the views of the chosen one. The drawing grows without changing form.
- In the compact layout the row folds to the current view and unfolds on hover, on keyboard focus and on click, so touch and keyboard reach it.
- Ariad, hidden today, stays out of the row. The ids `chat`, `artifacts` and `canvas` do not change.

```text
◌ Conversation │ MAPS
               │ ◈ Briefing · ▱ Field · ▤ Canvas · ◇ Memory
```

## Not Known

How the caption and the fold are drawn in each theme; whether the old names (Agentic Field, Agent Canvas) change everywhere they are cited (`JourneyLevelCard.tsx`, Settings, documentation) in this CR or with CR393; how many views fit the compact width before the fold.

## To Plan When It Is Pulled

Builds after CR394 (the Memory view) and CR401 (the Briefing view), so the four views exist. Draw it in the dev app for the Navigator to confirm, then the labels, the caption, the always-visible row and the fold, test first with the tests that read the tab list, keeping the persisted ids.

## Built (2026-12-20)

Test first: `src/tests/cr395Maps.test.tsx` (6), five of them failing before the change.

- **The row:** the Conversation first, apart; then a hairline and the group Maps with the caption "Maps" over its views, Briefing, Field, Canvas, Memory, in that order (`OperationalWorkspaceSwitcher.tsx`). The labels are the short names; the ids and panels did not change. The Field and the Canvas still leave the row when their extension is off, and the caption stays while any view remains.
- **Always visible:** nothing hides the views in the wide layout.
- **Compact layout:** the views fold to the current one and unfold on hover, on keyboard focus within the group and on a click on the current view (state in the switcher; choosing another view goes there and folds again). It uses `:focus-within` and no `:has()`, so it holds on the macOS 12 floor.
- **Light themes:** the caption takes the muted ink the other labels of the row take.
- **Not done here:** the long names (Agentic Field, Agent Canvas) stay in Settings and in `JourneyLevelCard.tsx`; renaming those belongs with CR393, which is about how the chambers are called in Settings. The Navigator can ask for them here.
- **Drawn, not seen:** the caption's size, the hairline and the fold were drawn from the existing tabs' tokens and have not been seen in the running app; the Navigator's confirmation of the drawing is the point of the validation, as the CR planned.

Suite in a clean environment: 481 files, 4169 tests passed. `npm run build`: passed. Not seen running by the agent.

### Iteration 1 (2026-12-20): the caption refused, the chamber drawn as a tab with its drawer

The Navigator saw the first drawing and refused it: in the wide layout switching stayed practical but the caption MAPS over the row read as a strange title, and in the compact layout neither the drawing nor the practicality held (the fold lived on hover, which touch cannot reach). He asked for alternatives and accepted the price of a second click for a better drawing, and chose, among three, the chamber as a real tab, asking that the connection between Maps and its views be felt visually, not two rows of buttons that appear and disappear.

Redrawn so the connection is the shape itself: the row holds Conversation and the Maps tab; choosing Maps opens the chamber on the view the person last left it on (the Briefing on the first visit), and the four views hang from the open tab in a drawer that shares its background, fused at the corner where they meet; in the light themes one border runs around both. The drawer slides open quietly and respects reduced motion. Entering the chamber costs a second click; moving between views costs one, and the compact layout uses the same drawing with the drawer wrapping, no fold. The old caption, hairline and hover fold were removed. The RS040 model's sentence that Maps stays a caption while it is the only chamber is superseded by this, decided on the screen.

Suite: 481 files, 4170 tests; `tsc` and build passed. Not seen running by the agent.

### Iteration 2 (2026-12-20): the grouping dropped, one row ordered by use

The Navigator saw the chamber tab with its drawer and said it was still not good, and asked to go back to a single row in the order Conversation, Field, Canvas, Memory, Briefing. Neither drawing that grouped the views paid for what it cost while Maps is the only chamber, so the row groups nothing: no caption, no chamber tab, no drawer. What the CR keeps from its request is the short names (Field, Canvas, Memory, Briefing, with Settings keeping the long ones until CR393) and an order by use, the Briefing, read least often, moving to the end. The persisted ids and panels do not change. The CSS of both earlier drawings was removed; the branch carries one commit, amended.

Whether Maps is ever drawn as a group is left to the arrival of a second chamber; the title of this CR is kept for its history.

Suite: 481 files, 4167 tests; `tsc` and build passed. Not seen running by the agent.

### Iteration 3 (2026-12-20): the compact row folds behind More

The Navigator saw the single row in the compact layout: too many buttons, and no room left for the Journey's name. He asked for the row to keep Conversation, Field and Canvas, with a More option opening the rest, and to see the design before it was built. The design shown and accepted ("pode implementar como você recomendou"):

- In the compact layout the row keeps the first three tabs available and the rest go behind **More ▾**; with every extension on that is Conversation, Field, Canvas, and More holds Memory and Briefing. With only the Field on, the row is Conversation, Field, Memory and More holds the Briefing; with both off, three tabs remain and More is not drawn. The wide layout keeps every tab in the row.
- More is named in words, not ⋯, because the header already carries the conversation's ⋯ menu.
- While a view behind More is open, More takes its icon and name (for example ◇ Memory ▾) and is marked as the current tab, because the views carry no title of their own.
- The menu is drawn like the app's other menus (dark and light themes), under the button; a choice opens the view and closes it, Escape and a click outside close it, the arrows walk it, and the current view is checked. More is disabled with the tabs during work.

The switcher is told the layout by the app (`compact`) and splits the row in a pure function, `splitOperationalRow`. Suite: 482 files, 4174 tests; `tsc` and build passed. Not seen running by the agent.

## Closed (2026-12-20)

Closed on the Navigator's word after he validated the single row and the compact More menu in the dev app. Merged into `main` with `git merge --no-ff` as `1bbba8ee`; the suite (482 files, 4174 tests) and the build passed on the merged result. The CR closed with a different shape from its title: the views are not grouped under Maps; they are one row with short names, in the order Conversation, Field, Canvas, Memory, Briefing, and the compact layout folds the tabs past the third behind More. The Maps chamber, as a visible group, waits for a second chamber.

Not reported as seen by the Navigator in this closing: keyboard walk and Escape in the More menu, the light themes, and the extensions off in the compact layout. Settings keeps the long names until CR393.


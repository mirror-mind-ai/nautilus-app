[< RS040](index.md)

# CR394: Journey Memory as a View Beside Field and Canvas

**Status:** done 2026-12-19; merged as `388075d7` (code `f151e187`)
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** merge `388075d7` into `main`
**Requested:** on 2026-12-19, when the Navigator opened RS040: create a new view, Journey Memory, moving "View Journey Memory" from the menu into a tab like the field and the canvas.

## Friction

The memory of a Journey is reached from a menu item, "View Journey Memory…", that toggles a panel over the conversation (`App.tsx`, `journeyMemoryOpen`). The Field and the Canvas are tabs beside the conversation. The memory belongs with them and is hidden in a menu.

## What Is Known

Read in the code on 2026-12-19, not run.

- The surfaces are a list in `OperationalWorkspaceSwitcher.tsx`: Conversation, Agentic Field, Agent Canvas and Ariad, each with an id that is persisted selection state.
- The memory panel is opened by a state flag and a menu item; its loading is tied to that flag (`App.tsx`, the read of the Journey's memory when `journeyMemoryOpen`).
- Which surfaces are offered per Journey is decided in `journeySurfaceAvailability.ts`.

## Decided (Navigator, 2026-12-19)

The Memory is the last of the four views of Maps (Briefing, Field, Canvas, Memory), in the always-visible row of views that CR395 draws ([RS040](index.md#the-model-navigator-2026-12-19)).

## Not Known

Whether the panel can be moved as it is or must be redrawn for a tab; whether the menu item stays as a shortcut; whether the new view has its own switch in Settings (CR393); what it does on a Journey that has no memory yet; how it behaves in the compact layout.

## To Plan When It Is Pulled

Add the view to the list of surfaces, as a view of Maps, move the panel into it, keep loading on demand, test first, and remove the menu item or turn it into a shortcut as the Navigator chooses.

## Built (2026-12-19)

Test first: `src/tests/cr394JourneyMemoryView.test.tsx`, eight tests failing before the view, then five more failing before its drawing.

- `memory` is a new operational surface, labelled Journey Memory with the ◇ glyph, after the Agentic Field and the Agent Canvas (`OperationalWorkspaceSwitcher.tsx`), available (`journeySurfaceAvailability.ts`) and remembered per Journey like the other tabs (`journeyViewMemory.ts`).
- It has no switch in Settings: the memory is Mirror's data, not an extension. So with both extensions off the tab row is drawn for everyone, with Conversation and Journey Memory. Whether it gets a switch is CR393's question.
- The panel left the conversation column for its own tab panel (`operational-memory-panel`); the `journeyMemoryOpen` flag is gone, and the memory is read only while the view is shown, as the Canvas is.
- Drawn as the Canvas is, after the Navigator felt a break in design: moved as it was, the view kept the floating card of the old panel, a title repeating the tab, a footer sentence and memories boxed inside the card. Now it has no card and the Canvas's inset, scrolls as one surface, opens with the counts in a quiet line beside the Canvas's reload control (always there), shows memories as rows under a hairline, and says where memories come from only when there are none yet. No close button: the tabs are the way out. The light themes' rule (CR286) follows the new classes.
- "View Journey Memory…" stays in the ⋯ menu as a shortcut that opens the view. Opening a memory's conversation leaves the view for the Conversation.
- The label is Journey Memory until CR395 names the views of Maps.

Suite in a clean environment: 477 files, 4136 tests passed. `npm run build`: passed. Not seen running by the agent.

## Closed (2026-12-19)

Closed on the Navigator's word after he ran the dev app: the first drawing broke with the Field and the Canvas and was redrawn as the Canvas is, and he then said the break had improved. Merged with `git merge --no-ff` as `388075d7`; on the merged result the suite passed (477 files, 4136 tests) and the build passed. Seen by the Navigator: the view and its drawing in the dark theme. Not reported as seen: the light themes, the compact layout, the ⋯ menu shortcut and the return to a remembered view. The overview the view still needs is CR402.

[< RS040](index.md)

# CR394: Journey Memory as a View Beside Field and Canvas

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

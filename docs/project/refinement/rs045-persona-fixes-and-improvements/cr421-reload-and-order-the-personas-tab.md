[< RS045](index.md)

# CR421: Reload and Order the Personas Tab

**Status:** captured 2026-12-24; nothing built
**Difficulty (estimated):** small: a menu on one tab button, two buttons that already exist for the Journeys tab, a sort the list does not have, their tests, the manual and its Portuguese pair
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-24, using the Personas tab after alpha.45.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`, in the same commit as the build.

## Friction

The Personas tab shows the personas in one order, by name, and gives no way to read the list again. The Journeys tab does both:

- Its tab button has a context menu, "Journey tree options", with **Reload Journey tree** (↻), which reads the registry again
  without restarting the app.
- Its tools row has two small buttons to **order the list by** Recent or A–Z, kept in the Journeys tab's own preferences.

A persona made, renamed or deleted outside the app (the `mirror` command, a persona's desk edited by hand) shows only after the
app is restarted, and a person with many personas cannot bring the ones they use to the top.

## What Is Wanted

- **Reload from the tab's context menu.** A right click on the **Personas** tab button (and the keyboard's menu key, as on the
  Journeys tab) opens a small menu with **Reload personas** (↻), which reads the list of personas again, with the state
  "Reloading…" while it reads and a line when it fails, as Reload Journey tree does.
- **Two ordering buttons on the Personas tab**, the same two the Journeys tab has, drawn the same way: **Recent** (the persona
  worked with last first, the never worked last) and **A–Z** (by the name a person reads, as the list is ordered today).
- **The order is kept** across restarts, as the Journeys tab's is, and it is the order the tab, a persona's search results and
  the collapsed rail's personas all follow.

## Decisions (the Navigator, 2026-12-26, Turn 1 of RS045)

- **D1. A list of its own.** A persona's Recent comes from a list kept for personas alone, not from the Journeys' `recentJourneyIds`,
  which holds eight ids shared with the Journeys: with it, only the last few personas would be in order.
- **D2. A–Z first.** The order a person meets before choosing one is today's, by name.

## Read Before Capturing (2026-12-24), Not Run

- `src/app/App.tsx`: the Journeys tab button carries `onContextMenu={(event) => openJourneyTreeMenu(...)}` and the menu
  `journey-tree-context-menu` ("Journey tree options"), whose second item calls `reloadJourneyTree()`. The Personas tab button
  has no `onContextMenu`.
- The tools row of the Journeys tab draws two buttons in a `journey-tool-switch` group (`aria-label="Order the list by"`) from
  `JOURNEY_TOOL_LABELS` and `JourneyToolIcon` (`src/app/JourneyToolIcon.tsx`, "recent" and "name"), with
  `journeyListSort` and `chooseJourneyListSort`.
- `readPersonaList` in `App.tsx` already reads the list again (it is what the first load calls); nothing reaches it from the
  interface after that.
- `sortPersonaList` in `src/domain/personaList.ts` orders by the name a person reads, accents and case aside, then by id. There
  is no other order.
- Not read: where a persona's "last worked" would come from. The Journeys tab's Recent is the last message sent, kept per Journey
  in the app's preferences (`markJourneyRecent`); whether the persona keys DS-006 persisted are enough to order by, or a read of
  the persona's conversations is needed, is for the build to find out, and for the Navigator to be told if it is not simple.

## Acceptance

- A right click on the Personas tab opens a menu with Reload personas; choosing it reads the list again and a persona added
  from the terminal shows without restarting. The menu opens from the keyboard too and closes on Escape or outside click.
- The Personas tab has the two ordering buttons; **A–Z** gives today's order and **Recent** puts the persona worked with last
  first. The chosen order survives a restart.
- The Journeys tab's menu, buttons and order are unchanged, and so is Activity's.
- Seen in a dev build by the Navigator with a rehearsal home, never the production home, on a light theme too.

## Falsifier

Reload leaves a persona deleted outside the app in the list, or the Recent order puts a persona that was never worked with
above one that was, or choosing an order on Personas changes the order of the Journeys tab.

## Not Done

- Everything: nothing is built.

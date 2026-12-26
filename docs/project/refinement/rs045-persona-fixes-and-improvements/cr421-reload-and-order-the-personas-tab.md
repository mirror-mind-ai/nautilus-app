[< RS045](index.md)

# CR421: Reload and Order the Personas Tab

**Status:** done 2026-12-26; validated by the Navigator step by step in a dev build on macOS, against the rehearsal home `cv017-ds002`; merged as `4b3432f0` (code `edb172c8` and `8c97a91c`, `78e98d09`); not yet in a release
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

## Built (2026-12-26)

- **Recent reads what the app already keeps (D1).** Reading for the build showed that a persona never enters the Journeys' recents
  (`recordAdmittedJourneyActivity` returns before `markJourneyRecent` for a persona), and that its last work is already kept per
  home under its subject key in `lastWorkedAtByJourneyId` (CV-015.DS-006, D6): written when a message is admitted to any of its
  conversations, kept through a reload of the Journey tree and a relaunch, let go when Mirror no longer names the persona. That is
  the list of its own D1 asked for, with no cap of eight, so no second list was made. `orderPersonaList` in
  `src/domain/personaList.ts` orders by it, latest first, the never worked after by name.
- **The order (D2)** is kept per runtime channel in the renderer's storage, apart from the Journeys tab's
  (`mirror-desktop:persona-list-sort:v1`, `loadPersonaListSort` / `savePersonaListSort`), A–Z until another is chosen. The two
  buttons are drawn in the Personas tab's tool row by `PersonaSidebarSection`, with the Journeys tab's icons and words.
- **What follows the order:** the tab's rows, its search, and the @ list under the composer, which the manual already said follows
  the tab's order. **The collapsed rail does not:** CV-015.DS-006.US-3 placed its personas in Activity's order so the rail does
  not depend on the tab it was collapsed from, and this CR does not reverse that. What Is Wanted said otherwise; the build kept the
  earlier decision.
- **Reload personas** is the one item of a menu on the Personas tab button (`aria-label="Personas options"`), opened by a right
  click, the menu key or Shift+F10, closed by Escape or a click outside. It calls `readPersonaList`, the first load's reading; while
  it reads the item says "Reloading…" and the tab shows "Reading the personas from Mirror…", and a failure shows the tab's own line
  with **Try again**.
- **Manual:** a new question in `guide/personas.md`, "How do I order the personas, or read them again?", and its Portuguese pair.
- **Tests:** `src/tests/rs045Cr421PersonasTabReloadAndOrder.test.tsx`, written first and seen failing (nine of ten).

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

- Seen running: nobody has; the Navigator validates it in a dev build.

## Validated (2026-12-26)

The Navigator ran the script in a dev build, one step at a time: the two buttons with A–Z pressed and the list as before; Recent
putting Coach first (its last work, read in the app's preferences file, was the latest of the personas, Strategist next); the
tab's menu opening with Reload personas; a persona made in the terminal, in the rehearsal home, not showing until Reload personas read the
list again; and the order surviving a reopening of the app, with the Journeys tab untouched. One finding from the step on the menu:
the right click left the word "Personas" selected, as it had on the Journey rows and the Field's tree before they were made
unselectable; the tab buttons took the same rule, which stops the Journeys tab marking its name too.

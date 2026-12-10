[< RS016](index.md)

# CR366: Pin Journeys to the Top of Activity

**Status:** captured 2026-12-10; read against the code, nothing built
**Driver:** Navigator
**Requested:** on 2026-12-10, in this Journey: "remove the Pinned tab and change this feature into something like WhatsApp's pin. When I pin a conversation in WhatsApp it moves it up and keeps it always visible at the top. What is below keeps changing by its own rules, but what is on top stays stable."

## Friction

**Read from the code (2026-12-10), not observed.**

- What is pinned today is a **Journey** (`pinnedJourneyIds` in the Journey preferences; "Pin Journey" / "Unpin Journey" and the moves up, down and to the top in `src/app/JourneyItemContextMenu.tsx`; drag to reorder in the Pinned view through `placePinnedJourney`).
- Pinning only has an effect in its own view, Pinned (`orderPinnedJourneys`). Activity ignores it: a pinned Journey moves between Need you, Working and Idle like any other.

## What would be planned

1. Remove the Pinned view; a saved preference that names it opens Activity.
2. In Activity, the pinned Journeys come first, in the person's order, and do not move with their state: the state is said by the row's own glyph and lines, as today. Below them, Need you, Working and Idle keep their rules for the others.
3. Pin, unpin and the moves stay in the Journey's menu; the drag to reorder moves to the pinned block of Activity.
4. To decide with the Navigator, before building: what is pinned (Journeys, as today, or also a single conversation); whether the pinned block has a heading or only a mark on each row; whether a pinned Journey in motion also appears in Need you or Working (proposed: no, never twice).
5. Tests first: the order of Activity with pins, a pinned row that changes state and stays, the moves, and the migration of the saved view.

## Not Done

Nothing built. Depends on CR365 only in that both change the same list.

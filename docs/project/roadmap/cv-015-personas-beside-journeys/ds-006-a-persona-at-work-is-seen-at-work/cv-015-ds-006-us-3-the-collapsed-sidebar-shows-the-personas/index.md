[< Parent](../index.md)

# CV-015.DS-006.US-3 - The Collapsed Sidebar Shows the Personas

**Status:** 🟠 Implemented: built on 2026-12-23 as `7d7ddba6`, waiting for the Navigator's validation
**Type:** User Story

---

## User Story

As the Navigator with the sidebar collapsed,
I want the Personas tab to show the personas' icons on the rail,
So that I can reach a persona and see its state without opening the sidebar.

## Outcome

With the sidebar collapsed and the Personas tab open, the rail shows one tile per persona (its image or glyph, with the
state mark), in the Personas tab's order, opening the persona on click and with the persona's menu on a right click. On
the Activity and Journeys tabs the rail shows the Journey tiles as now (D7).

## Acceptance Behavior

```text
Given the Personas tab is open
When the person collapses the sidebar
Then the rail shows each persona's icon with its state, and a click opens the persona

Given the Activity or the Journeys tab is open
When the sidebar is collapsed
Then the rail shows the Journey tiles, as before
```

## Scope

- The persona tiles on the rail.

## Out Of Scope

- Persona rows on the rail's other tabs, and Search on the rail.

## Validation

The test guide's steps 9 and 10.

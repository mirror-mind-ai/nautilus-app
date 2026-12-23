[< Parent](../index.md)

# CV-015.DS-006.US-3 - The Collapsed Sidebar Shows the Personas

**Status:** 🟠 Implemented: built on 2026-12-23 as `7d7ddba6`, waiting for the Navigator's validation
**Type:** User Story

---

## User Story

As the Navigator with the sidebar collapsed,
I want the collapsed rail to show the personas that are alive beside the Journeys,
So that I can reach a persona and see its state without opening the sidebar.

## Outcome

With the sidebar collapsed, on any tab, the rail shows the personas that are alive (what Activity would list, and the open
persona) first, each with its image or glyph and the state mark, then the Journey tiles as before; a click opens the persona
and a right click its menu (D7, revised on 2026-12-23). A persona with nothing to report is in the Personas tab only.

## Acceptance Behavior

```text
Given any tab is open and a persona is at work, or worked today, or open
When the person collapses the sidebar
Then the rail shows that persona's icon with its state, and a click opens the persona

Given a persona has nothing to report and is not open
When the sidebar is collapsed
Then the rail does not show it, and the Journey tiles are there as before
```

## Scope

- The persona tiles on the rail.

## Out Of Scope

- Every persona on the rail, a different rail per tab, and Search on the rail.

## Validation

The test guide's steps 9 and 10.

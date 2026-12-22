[< Parent](../index.md)

# CV-015.DS-002.US-2 - Set the Desk Up Again, and Keep It When the Persona Goes

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented on 2026-12-22 on the branch `cv-015-ds-002-the-desk` (`fe8625d8`), waiting for the Navigator's
validation in the dev app (steps 7 and 9 of the test guide). Tests written first and seen failing; a real-host test
deletes a persona with a desk and a briefing and finds the folder and its files untouched, the briefing counted in the
preview and refused as unknown afterwards. The manual page gains both.
**Type:** User Story

---

## User Story

As a person who works with personas at their desks,
I want to bring a desk up to date when the app changes, and to know a desk stays when its persona goes,
So that a desk is never left under an old agreement and never lost without my word.

## Outcome

`Set up desk again` in the persona row's context menu rewrites the app's sections and places the message
only into an empty composer; sent on a desk that meets every point, the agent changes nothing and says
so. The deletion dialog says `Its desk at <desk> stays on disk.`; after the deletion the folder is there
and the briefing is gone.

## Acceptance Behavior

```text
Given the Coach's desk set up and filled
When the Navigator chooses Set up desk again and sends the message
Then the agent says nothing is missing and changes nothing

Given a test persona with a desk and a briefing
When the Navigator deletes it
Then the dialog names its desk as staying, the folder stays, and the briefing is gone from the Core
```

## Scope

- The menu item, the dialog's line, a real-host test of the deletion on the dev pin.

## Out Of Scope

- Deleting a desk's folder from the app.

## Validation

Steps 7 and 9 of the test guide.

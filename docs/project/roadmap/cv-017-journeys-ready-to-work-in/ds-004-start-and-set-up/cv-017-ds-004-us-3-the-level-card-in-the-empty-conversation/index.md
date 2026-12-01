[< Parent](../index.md)

# CV-017.DS-004.US-3 - The Level Card in the Empty Conversation

**Status:** 🔵 In progress

Built on 2026-12-01 on the CV-017 branch (`bc7dfd30`, `1ac87f3c`); the suites are green ([test guide](../test-guide.md)). Waits for the Navigator's validation in the dev app.
**Type:** User Story

---

## User Story

As a person working in a Journey the app set up,
I want to see in the empty conversation what the Journey has and what it still lacks,
So that I know when it is ready to talk and when it is complete.

## Outcome

In the empty conversation of a Journey the app set up that is not complete, the Journey's own and a new
one, a compact card shows the level of TS-2: the folder, the description, the sections not written yet,
whether the app's sections are its text, and one line saying an image and a canvas are possible and
never required. Text only, with no emoji or glyph. It goes away when the Journey is complete. Two
proposals of [the plan](../plan.md) (Decision 6), kept only if the Navigator keeps them: the card offers
"Write the setup message", which fills the composer with TS-1's message, so a Journey started without
setting up can still be set up; and the Journey Briefing panel says the level in one line, where
"complete" is seen once the setup message has been sent.

## Acceptance Behavior

```text
Given a Journey the app set up, ready to talk, with an empty conversation
When the person looks at it
Then the card says "Ready to talk" and names Agentic Field and Trails as not written yet

Given the same Journey once complete
When the person opens a new conversation
Then there is no card, and the panel says "Level: complete."

Given a Journey the app did not set up
When its conversation is empty
Then there is no card
```

## Validation

Vitest over the card with `renderToStaticMarkup` and over its placement. In the dev app, steps 3, 5, 6
and 8 of [the test guide](../test-guide.md).

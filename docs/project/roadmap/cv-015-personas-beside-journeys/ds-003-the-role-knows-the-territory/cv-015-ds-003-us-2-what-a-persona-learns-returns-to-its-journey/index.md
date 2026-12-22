[< Parent](../index.md)

# CV-015.DS-003.US-2 - What a Persona Learns Returns to Its Journey

**Status:** ✅ Done on 2026-12-22, validated by the Navigator with one reservation (see the DS), merged into `main` as `fa0a3f19` and the Core's RS014 into its `main` as `61d44307`, not released
**Type:** User Story

---

## User Story

In order to find what I worked out with a Role where the work lives,
As the Navigator,
I want what the Mirror learns in a persona's conversation to appear in the Journey it concerns, with the
persona's name and the way back,
So that the desk and the Journeys share one memory without my carrying it by hand.

## Outcome

`JourneyMemoryPanel.tsx` draws the persona's name and, for a memory born in a persona's conversation,
"Open the conversation" opens that persona's place on its Conversation view (`App.tsx`). A real-host
test proves the learning pass finds a held conversation's work by its `no_key` refusal. The manual's
second question is written with its Portuguese pair, and the page's `covers:` names the Memory files.

## Acceptance Behavior

```text
Given the Strategist's conversation quiet for 30 minutes and a learning run after it
When the Navigator opens Maestro's Memory view
Then a memory from that conversation is there, tagged Strategist, and Open the conversation opens the Strategist's place

Given a memory of that conversation that concerned no Journey
When the Navigator looks in the Journeys' Memory views
Then it is in none
```

## Scope

- The panel, the handler, the real-host test, the manual's second question.

## Out Of Scope

- A view of the memories that concern no Journey (DS-004 or later).

## Validation

The Navigator, steps 5 to 8 of the test guide; vitest with renderToStaticMarkup; the real-host test.

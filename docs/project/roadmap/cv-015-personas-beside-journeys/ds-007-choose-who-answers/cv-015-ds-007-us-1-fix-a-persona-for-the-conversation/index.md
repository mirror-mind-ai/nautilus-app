[< Parent](../index.md)

# CV-015.DS-007.US-1 - Fix a Persona for the Conversation

**Status:** 🟠 Implemented on the branch and validated by the Navigator in the dev app on 2026-12-23 and 2026-12-24, every step of the guide, who answers included, on the Core's `12d18417`; waiting for his word to close with the DS
**Type:** User Story

---

## User Story

As the Navigator in a Journey's conversation,
I want a button under the composer that lets me choose which persona answers,
So that the same persona goes on answering until I give the choice back to Mirror.

## Outcome

The button of D1, the list of D2, the choice of D3: chosen in the list (or kept from the last turn with `Keep <persona>`),
it holds for the conversation, survives a relaunch and is cleared by ×; every turn sends `namedPersona` while it holds.
Waiting messages carry their persona (D5). Not drawn in a persona's place (D6). The manual's conversation page in English
and Portuguese.

## Acceptance Behavior

```text
Given a Journey's conversation with nothing chosen
When the person chooses the Strategist in the persona list and sends two turns of different subjects
Then both are answered and signed by the Strategist

Given the Strategist chosen
When the app is relaunched
Then the button still shows the Strategist

Given the Strategist chosen
When the person presses ×
Then the next turn is routed by Mirror, as before

Given the last turn was answered by the AI Engineer chosen by Mirror
When the person opens the list and chooses Keep AI Engineer
Then the AI Engineer is chosen for the conversation
```

## Scope

- The button, the list, the kept choice, `namedPersona` through Rust, the waiting messages' persona, the manual.

## Out Of Scope

- A mark of who chose in the transcript (D8), and the `@` (US-2).

## Validation

The Navigator, in the dev app, by the test guide.

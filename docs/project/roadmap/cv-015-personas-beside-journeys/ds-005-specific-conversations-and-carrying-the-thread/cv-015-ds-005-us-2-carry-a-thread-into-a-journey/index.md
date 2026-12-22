[< Parent](../index.md)

# CV-015.DS-005.US-2 - Carry a Thread Into a Journey

**Status:** 🟡 Planned: proposed on 2026-12-22 with the DS's plan, waiting for the Navigator's approval
**Type:** User Story

---

## User Story

In order that a project's work started with a persona continues where the project lives,
As the Navigator,
I want to carry a persona's conversation into a Journey as a new conversation prepared from it,
So that the Journey's agent picks the thread up, the persona's conversation stays whole, and the persona remembers where it went.

## Outcome

Carry to a Journey… in the header's ⋯ of the persona's place opens a dialog: the Journeys with the sidebar's Search and a
prefilled title (D5). The source is the conversation's newest Mirror Conversation, checked against the Core's holder
(C10b) and the persona's own thread. The Journey opens on the new conversation with the persona's variant of the prepared
message in the composer, unsent (D6), and a line on top that opens the persona's conversation (D7). The persona's next
turn in the source conversation carries the passage, and its journal records it (D8). The manual's second question and its
Portuguese pair.

## Acceptance Behavior

```text
Given the Strategist's conversation with messages
When the Navigator carries it to a Journey
Then the Journey opens on "From Strategist: …" with the prepared message unsent and the line that leads back

Given a persona conversation with nothing sent
When the Navigator chooses Carry to a Journey…
Then the dialog says there is nothing to carry yet

Given the Strategist's next turn in the conversation it came from
When the turn ends
Then its journal holds the passage, and the envelope's line is gone from the turn after
```

## Scope

- The ⋯ item, the dialog, the checked source and the creation in the Journey.
- The persona's prepared message, the origin line and `sourcePersonaId` in the catalog entry.
- The pending passage, durable in the home's state, cleared on admission.
- The manual's second question and its pair.

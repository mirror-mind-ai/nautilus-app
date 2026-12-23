[< Parent](../index.md)

# CV-015.DS-005.US-2 - Carry a Thread Into a Journey

**Status:** ✅ Done: validated on 2026-12-23 and merged as `2abe8895`. Built: on 2026-12-22 on the app's side: `8edb9c4e`; the source check waits for TS-1 (C10b) in the dev pin
**Type:** User Story

---

## User Story

In order that a project's work started with a persona continues where the project lives,
As the Navigator,
I want to carry a persona's conversation into a Journey, into a new conversation or one already there, prepared from it,
So that the Journey's agent picks the thread up, the persona's conversation stays whole, and the persona remembers where it went.

## Outcome

Carry to a Journey… in the header's ⋯ of the persona's place opens a dialog: the Journeys with the sidebar's Search, then
Into, a new conversation with a prefilled title or one already there, the Journey's own included (D5). The source is the
conversation's newest Mirror Conversation, checked against the Core's holder (C10b) and the persona's own thread. The
Journey opens on that conversation with the persona's variant of the prepared message in the composer, unsent (D6); a
new conversation shows a line on top that opens the persona's conversation, an existing one a line above its composer
while the message waits (D7). An existing conversation whose composer holds a draft, or that is in motion, is refused. The persona's next
turn in the source conversation carries the passage, and its journal records it (D8). The manual's second question and its
Portuguese pair.

## Acceptance Behavior

```text
Given the Strategist's conversation with messages
When the Navigator carries it to a Journey
Then the Journey opens on "From Strategist: …" with the prepared message unsent and the line that leads back

Given the Journey's own conversation with an empty composer
When the Navigator carries into it
Then it opens with the prepared message unsent, under a line that leads back, and no conversation is created

Given a Journey conversation whose composer holds a draft
When the Navigator tries to carry into it
Then the dialog says so and the draft is untouched

Given a persona conversation with nothing sent
When the Navigator chooses Carry to a Journey…
Then the dialog says there is nothing to carry yet

Given the Strategist's next turn in the conversation it came from
When the turn ends
Then its journal holds the passage, and the envelope's line is gone from the turn after
```

## Scope

- The ⋯ item, the dialog with Into, the checked source, the creation in the Journey or the existing conversation's draft.
- The persona's prepared message in its two forms, the origin line and `sourcePersonaId` in a new entry, the waiting line
  above an existing conversation's composer.
- The pending passage, durable in the home's state, cleared on admission.
- The manual's second question and its pair.

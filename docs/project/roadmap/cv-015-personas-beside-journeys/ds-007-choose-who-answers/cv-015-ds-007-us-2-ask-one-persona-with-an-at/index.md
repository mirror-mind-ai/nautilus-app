[< Parent](../index.md)

# CV-015.DS-007.US-2 - Ask One Persona With an @

**Status:** 🟠 Implemented on the branch on 2026-12-23 (`df83d549` to `9100b8b8`), not validated; the @'s mark is a line above the composer, as the Navigator accepted (the plan's "What US-2 Found"); its effect on a real turn waits for TS-1 and TS-2
**Type:** User Story

---

## User Story

As the Navigator in a Journey's conversation,
I want to name a persona with @ in a message,
So that it answers that message alone and the conversation goes back to whoever was answering.

## Outcome

The `@` of D4, resolved by the app: an id or a name without spaces, letter case aside, at the start of a word; `@` opens
the list at the caret and inserts a resolved token; one persona per turn; text sent as written; the `@` wins over the
button for that turn only. In a steer the `@` stays text and the composer says so (D6). The manual's conversation page in
English and Portuguese.

## Acceptance Behavior

```text
Given the button on Mirror chooses
When the person sends "@coach what do you think of this?"
Then the Coach answers that turn, and the next turn is routed by Mirror

Given the Strategist chosen on the button
When the person sends a message with @coach
Then the Coach answers it, and the next turn is the Strategist's

Given a message with voce@gmail.com, or @someone who is not a persona
When it is sent
Then it goes as text and nothing is named

Given a message with @coach and then @writer
When the person looks at the composer
Then only the Writer's token remains, and the Writer answers
```

## Scope

- The `@` reading, the list at the caret, the token, the steer note, the manual.

## Out Of Scope

- Reading a persona's name in free text without `@`, which stays the router's matter in the Core.

## Validation

The Navigator, in the dev app, by the test guide.

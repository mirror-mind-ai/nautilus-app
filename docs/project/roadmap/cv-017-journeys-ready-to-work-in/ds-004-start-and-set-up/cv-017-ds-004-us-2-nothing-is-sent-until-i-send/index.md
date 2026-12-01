[< Parent](../index.md)

# CV-017.DS-004.US-2 - Nothing Is Sent Until I Send

**Status:** 🔵 In progress

Built on 2026-12-01 on the CV-017 branch (`9e134f1b`); the suites are green ([test guide](../test-guide.md)). Waits for the Navigator's validation in the dev app.
**Type:** User Story

---

## User Story

As a person who finds a message already written in my composer,
I want to be told that the app wrote it for me and that it waits for me,
So that I read and change it before anything reaches the agent.

## Outcome

A line over the composer: "Nautilus wrote this message for you. Change it as you like: nothing is sent
until you send it." It shows while the conversation is empty and the composer holds the message the app
placed, changed or not, and goes when the message is sent, when the composer is emptied or when a
starter replaces the text. It is not kept across a restart.

## Acceptance Behavior

```text
Given the opening message placed by Start and set up
When the person looks at the composer
Then the line is over it

Given the line shown
When the person changes a word
Then it stays

Given the line shown
When the person sends the message, empties the composer or chooses a starter
Then it goes
```

## Validation

Vitest over the line and the state that marks the placed message. In the dev app, steps 3 and 4 of
[the test guide](../test-guide.md).

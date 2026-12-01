[< Parent](../index.md)

# CV-017.DS-004.US-1 - Start and Set Up, or Start Without Setting Up

**Status:** 🔵 In progress

Built on 2026-12-01 on the CV-017 branch (`e27378d7`); the suites are green ([test guide](../test-guide.md)). Waits for the Navigator's validation in the dev app.
**Type:** User Story

---

## User Story

As a person who has just created a Journey,
I want to start it with a setup message ready, or start it empty,
So that the Journey can be made ready to work in with one gesture, and I know before the click what the agent will do.

## Outcome

On a Journey the app set up, not started and not complete, the not-started surface
(`JourneyThreadState.tsx`) offers "Start and set up" as the main action and "Start without setting up"
beside it, under a notice that says the message is written for the person to read, change and send, and
that once it is sent the agent will create and edit files in the Journey's folder, named. Start and set
up starts the Journey as today and, once the conversation is ready, places the message of TS-1 in the
composer, shows the conversation and puts the cursor there; it never replaces text already in the
composer. Start without setting up starts it as today. Every other not-started Journey keeps today's
surface and its single "Start this Journey"; while the briefing is read the actions wait, and a failed
read offers today's button.

## Acceptance Behavior

```text
Given a Journey the app set up, not started
When the person selects it
Then the notice names its folder, and "Start and set up" comes before "Start without setting up"

Given a not-started Journey whose briefing has no section from the app
When the person selects it
Then the surface is today's

Given "Start and set up" pressed
When the conversation is ready
Then the composer holds the opening message, the cursor is in it, and nothing was sent

Given "Start without setting up" pressed
When the conversation is ready
Then the composer is empty
```

## Validation

Vitest over the surface with `renderToStaticMarkup` and over the start's setup branch. In the dev app,
steps 1 to 3, 7 and 8 of [the test guide](../test-guide.md).

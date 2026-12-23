[< Parent](../index.md)

# CV-015.DS-007.TS-3 - A Turn With No Choice Stays as It Is

**Status:** 🔵 In progress: the pins are written and green on the code before any change (`98d9ee0c`); they close after US-2, run on the built stories
**Type:** Technical Story

---

## Technical Story

In order that choosing a persona changes nothing for a turn where nothing is chosen,
As the Driver,
I want tests that pin a Journey's and a persona's turn request, the steering path and the waiting messages before any change,
So that the stories build on what the code does, not on what it seems to do.

## Outcome

Written first, green on the code as it stands: `context_request` for a Journey (`journeyId` alone) and for a persona
(`personaId` alone); steering does not reach `prepare_turn`; the waiting messages' stored shape (CR259) and any other
queue a message can wait in, listed in the plan. After US-1 and US-2 the same pins prove a turn with no choice sends
today's request byte for byte.

## Acceptance Behavior

```text
Given the code before any change
When TS-3's pins run
Then they pass, and the plan lists every queue a message can wait in

Given US-1 and US-2 built
When a Journey's turn is sent with nothing chosen
Then its request is today's
```

## Scope

- The pins and the findings.

## Out Of Scope

- Any change to what the composer draws.

## Validation

The suites, and the findings in the plan for the Navigator to read.

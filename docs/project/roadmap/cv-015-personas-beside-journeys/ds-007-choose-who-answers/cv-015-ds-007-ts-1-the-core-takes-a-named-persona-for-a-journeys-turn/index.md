[< Parent](../index.md)

# CV-015.DS-007.TS-1 - The Core Takes a Named Persona for a Journey's Turn

**Status:** ✅ Done on 2026-12-24, merged with DS-007 as `3e165970`
**Type:** Technical Story (Core)

---

## Technical Story

In order that the person's choice of persona reaches a Journey's turn with the Journey kept,
As the Driver in `mirror-core`,
I want `deliverMirrorContext` to take a `namedPersona` beside `journeyId`,
So that the turn is answered by that persona without a routing call.

## Outcome

C11 as in [the request](../core-request-c11.md): on a delta the named persona replaces the routing call and its section is
delivered as today; on a full load it is passed as `persona`; the Journey layer is kept; the briefing and the panorama stay
a held turn's; an unknown id is `unknown_persona`; no routing row is written. A request without it is answered as today.

## Acceptance Behavior

```text
Given a Journey's Conversation and namedPersona strategist
When deliverMirrorContext is called on a delta or a full load
Then the strategist answers, the Journey is kept and the router is not called

Given no namedPersona
When deliverMirrorContext is called
Then everything is today's
```

## Scope

- C11, test first, in the Core's suites and gates.

## Out Of Scope

- The router's instructions, and any reading of names in free text.

## Validation

The Core's suites in a clean environment; the Navigator's word closes RS016 in `mirror-core`.

[< Parent](../index.md)

# CV-015.DS-005.TS-1 - The Core Deletes and Inspects a Held Conversation

**Status:** 🟠 Implemented in the Core on 2026-12-22 by `mirror-core`: branch `rs015-specific-conversations`, commits `fddad3cf`, `254546cb`, `34716907` (CR242, CR243); not merged, pushed or released
**Type:** Technical Story (Core)

---

## Technical Story

In order that a persona's conversation can be deleted behind the Core's backup and carried into a Journey with its provenance checked,
As the Mirror Core,
I want `deleteConversation` to delete a Conversation held to a named persona, and `inspectConversation` to say which persona holds a Conversation,
So that the app manages a persona's conversations as it does a Journey's, and never reads one it cannot name.

## Outcome

C10a and C10b as [the request](../core-request-c10.md) names them, built in the Core under its own authorization in
`mirror-core`, as RS015 on a short branch cut from `61d44307`, with the Core's gates. A Journey's deletion and inspection
answer as today; `listJourneyConversations` and `renameConversation` do not change (the plan, D4).

## Acceptance Behavior

```text
Given a Conversation held to strategist
When deleteConversation names it with personaId strategist
Then it is deleted behind a verified backup and the receipt names the persona

Given the same Conversation named with another persona or a journeyId, or a Journey's named with a persona
When deleteConversation runs
Then it is refused with conversation_unavailable and nothing is backed up

Given a held, a Journey's and a subjectless Conversation
When inspectConversation runs on each
Then personaId is the held persona, null and null, every other field as today
```

## Scope

- `deleteConversation` by exactly one subject (C10a), its refusals and its receipt.
- `inspectConversation` answering `personaId` (C10b).
- The Core's own tests and gates; the finding on old persona ids recorded, not fixed.

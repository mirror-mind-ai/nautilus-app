[< Parent](../index.md)

# CV-015.DS-003.TS-4 - The Way Back From a Memory to Its Persona

**Status:** ✅ Done on 2026-12-22, validated by the Navigator with one reservation (see the DS), merged into `main` as `fa0a3f19` and the Core's RS014 into its `main` as `61d44307`, not released
**Type:** Technical Story

---

## Technical Story

In order that a memory born at a persona's desk leads back to where it was said,
As the app's frontend,
I want `memoryConversationTarget` to find a persona's conversation through the subject module, and every
memory's persona shown by its name,
So that the Memory view opens the persona's place and says who the memory came from in the person's words.

## Outcome

`src/domain/journeyMemory.ts` gains the target `{ kind: "persona_conversation", personaId }`, found
when the memory's Mirror Conversation is one of the generations of that persona's thread, read through
the subject module; the persona's display name comes from the personas the app already lists, the id
when unknown. Pure, tested on fakes.

## Acceptance Behavior

```text
Given a memory with persona strategist whose conversation is a generation of the Strategist's thread
When its target is found
Then it is the Strategist's conversation

Given a memory whose conversation belongs to no thread the app holds
When its target is found
Then there is none, as today

Given a memory with persona strategist and the personas listed
When its tag is drawn
Then it reads Strategist; and strategist when the name is unknown
```

## Scope

- The target, the name, their tests and a source guard on the prefix.

## Out Of Scope

- Wiring the panel and opening the place (US-2).

## Validation

Vitest on the target, the name and the guard.

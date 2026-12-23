[< Parent](../index.md)

# CV-015.DS-005.TS-3 - A Journey's Conversations Stay as They Are

**Status:** ✅ Done: validated on 2026-12-23 and merged as `2abe8895`. Built: on 2026-12-22: pins `22a0133a`, fences `165adc70`
**Type:** Technical Story

---

## Technical Story

In order that giving a persona more than one conversation changes nothing for a Journey,
As the Driver,
I want tests that pin a Journey's conversation calls before any change, and fences after,
So that the sync the Navigator named as the main worry stays as it was stabilised.

## Outcome

Written first, green on the code before any change: a Journey's catalog calls (`listJourneyConversations`,
`inspectConversation`, `renameConversation`, `rebindConversationJourney`) and their requests; creation with and without a
source; rename in the catalog; deletion sending `journeyId` for each generation; `createAgentHandoffPrompt`'s bytes. After
the stories: a persona key never reaches the Journey's catalog calls; a carry's source is refused when the Core names
another holder or the persona's own thread does not name it; the persona's Memory read never sends a Journey key, and the
Journey's never a persona key.

## Acceptance Behavior

```text
Given the code before any change
When TS-3's pinning tests run
Then they pass

Given the stories built
When a persona key reaches the Journey's catalog calls, or a carry's source is held by another persona
Then each is refused, and a Journey's calls are byte for byte as pinned
```

## Scope

- The pins, first; the fences, last.
- Two older fences change on purpose and are named in their commits: DS-001's refusal of a persona's Desktop conversation
  (lifted for creation, D2) and DS-001.TS-8's comment that a persona's catalog calls arrive with DS-005 (kept refused,
  D4).

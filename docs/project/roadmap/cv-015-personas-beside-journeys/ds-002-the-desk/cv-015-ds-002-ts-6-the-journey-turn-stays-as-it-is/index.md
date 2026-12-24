[< Parent](../index.md)

# CV-015.DS-002.TS-6 - The Journey Turn Stays as It Is

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented on 2026-12-21 on the branch `cv-015-ds-002-the-desk`: the pins first (`b355177e`, a
fixture freezing a Journey briefing's output for eleven inputs, and a source pin on a Journey's subject and folder),
the fences after (`4318b76e`). US-1 extends the registry audit to the setup surface it draws.
**Type:** Technical Story

---

## Technical Story

In order that the desk adds a place and moves nothing that exists,
As the app's test suite,
I want tests that pin today's Journey turn before the desk code and fence the desk after it,
So that a Journey turn and a routed persona never receive a desk's folder or briefing, and a persona
without a desk runs nothing.

## Outcome

Pinning tests written first (a Journey turn's folder, envelope and context request); fences after (no
desk folder and no briefing for a Journey key; a persona with no desk runs no turn and makes nothing;
the setup surface never hands a persona key to a Journey-registry consumer). The briefing's delivery
fence itself is the Core's, proven in TS-1, because the real host stops at `no_key` without a key.

## Acceptance Behavior

```text
Given the suites before any desk code
When the pinning tests run
Then they pass, and they pass unchanged after US-2

Given a Journey key
When its turn's folder and context request are resolved
Then they are today's, with no persona and no desk

Given a persona with no recorded desk
When a turn is attempted
Then it is refused before Pi starts, and no folder is made anywhere
```

## Scope

- The pinning tests, the fences, the registry audit for the new code.

## Out Of Scope

- DS-001's fences, which stay as they are.

## Validation

Cargo and vitest in a clean environment.

[< Parent](../index.md)

# CV-015.DS-002.TS-1 - The Core Keeps a Desk and Its Briefing

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented in the Core on 2026-12-21, by the Journey `mirror-core`, on the branch
`rs013-persona-desks` (RS013 "Persona Desks for the Host", CR238 the briefing, CR239 the desk path), commit
`ed5aaf5b` on `main`'s `074072bb`. Not merged, not pushed, not released. The Core's gates in a clean
environment: typecheck clean, lint its one existing warning, `git diff --check` clean, `npm test` 4,123 tests,
4,119 passed, 3 skipped, 1 failed (`diagnose.test.ts:320`, the standing one, on Node 24.22.2). Five existing
assertions that spell out an exact answer gained the new fields and nothing else.
**Type:** Technical Story (built in the Mirror Core)

---

## Technical Story

In order that a persona's desk and its briefing belong to the Mirror and stay with their home,
As the Mirror Core embedded by the app,
I want a persona briefing layer, read and written by calls and delivered only on a turn that holds its
persona, and a desk path recorded per persona by a call,
So that the app can set up a desk, record where it is, and have the persona read how its desk works
only at its desk.

## Outcome

C5 and C6 of the CV, as the plan's D1 and D2 shape them: `persona_briefing` with
`readPersonaBriefing` and `writePersonaBriefing`, the `identity set` guard, delivery on a held
persona's full turn and revised delta only; `desk_path` with `setPersonaDesk` and `readPersona`'s
`deskPath`; both in the deletion's inventory.

## Acceptance Behavior

The request's acceptance block, checked by the Core's own tests with stub providers.

## Scope

- A new Refinement Story in the Core (proposed RS013, two CRs), a short branch from the Core's `main`
  at `074072bb`, test first, the Core's gates in a clean environment.

## Out Of Scope

- A release, a tag, a push; the merge waits on the Navigator's closing word.
- The legacy metadata `briefing`; any default desk path computed in the Core.

## Validation

The Core's suites on the branch and on the merged result; the app's real-host tests of TS-3, TS-4 and
US-2 on the dev pin (TS-2).

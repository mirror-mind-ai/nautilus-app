[< Parent](../index.md)

# CV-015.DS-002.US-1 - Start and Set Up a Persona's Desk

**Status:** ✅ Done on 2026-12-22 (the Navigator validated it in the dev app and closed it with DS-002; merged in `81f4d57c`). Implemented on 2026-12-21 on the branch `cv-015-ds-002-the-desk` (`e3f12fe1`), waiting for the Navigator's
validation in the dev app (steps 1 to 6 and 8 of the test guide). Tests written first and seen failing; two native
reads back the surface (the plan accepts a chosen folder, and a desk state says none, ready or gone). The manual page
`docs/manual/guide/personas.md` and its Portuguese pair are on the branch, listed current by `manual:translations`.
**Type:** User Story

---

## User Story

As a person who talks with a persona,
I want its place to set up its desk the first time, where I choose,
So that the persona works with me from an office of its own and knows how that office works.

## Outcome

A persona with no desk opens on its setup surface (the plan's appendix): the planned folder, its rule
and what is there, the language, Start and set up. The press makes the desk, records it, writes the
starting files and the briefing's sections, and places the setup message. Sent, the agent fills the
desk; later turns run there with the briefing delivered. The manual gains
`docs/manual/guide/personas.md` and its Portuguese pair.

## Acceptance Behavior

The plan's acceptance block, from the Coach's first open to the Strategist's shared-root proposal.

## Scope

- The setup surface, the press and its steps, the placement of the message, the conversation at the
  desk afterwards, the manual page. English copy, light themes through `--ui-text` and `--ui-muted`,
  macOS 12 floor.

## Out Of Scope

- Set up again and the deletion's line (US-2); the persona's other views (DS-004).

## Validation

Steps 1 to 6 and 8 of the test guide, in the dev app on the dev pin, bound to the rehearsal home.

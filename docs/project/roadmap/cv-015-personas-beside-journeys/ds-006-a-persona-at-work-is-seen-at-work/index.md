[< CV-015](../index.md)

# CV-015.DS-006 - A Persona at Work Is Seen at Work

**Status:** 🟠 Implemented: built on 2026-12-23 (branch `cv-015-ds-006-a-persona-at-work`), waiting for the Navigator's validation

Pulled on 2026-12-23 at the Navigator's word, validating DS-005 ("Crie uma DS pra isso"). Planned in [the plan](plan.md),
with [its mockup](mockup.html) and [its test guide](test-guide.md).

---

## Outcome

A turn sent in a persona's continuous conversation or in one of its specific conversations is seen in the sidebar as a
Journey's is: in Activity, with the running animation, the state marks and the way to the conversation; in the Personas
tab, on the persona's row; and, with the sidebar collapsed, on the persona's icon on the rail. A Journey's Activity,
conversations and marks behave as before.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-006.TS-1](cv-015-ds-006-ts-1-pin-the-activity-and-find-what-drops-a-persona/index.md) | Pin the Activity and Find What Drops a Persona | Technical Story | Tests pin a Journey's Activity rows, conversations, marks and rail before any change; a real persona turn proves the runtime keeps its state under the persona's key, and what drops a persona key is listed | 🟠 Implemented: `940f0c5b` |
| [CV-015.DS-006.US-1](cv-015-ds-006-us-1-see-a-persona-at-work-in-activity/index.md) | See a Persona at Work in Activity | User Story | A persona with a turn running, an answer not opened, a failure, or conversations worked today is a row in Activity, derived as a Journey's, with its conversations under it | 🟠 Implemented: `b04c79a0` |
| [CV-015.DS-006.US-2](cv-015-ds-006-us-2-the-personas-tab-shows-the-same-state/index.md) | The Personas Tab Shows the Same State | User Story | The persona's row in the Personas tab and the place's header show the live mark, and what a persona's conversations did survives a relaunch | 🟠 Implemented: `f557a5d6` |
| [CV-015.DS-006.US-3](cv-015-ds-006-us-3-the-collapsed-sidebar-shows-the-personas/index.md) | The Collapsed Sidebar Shows the Personas | User Story | With the sidebar collapsed, on any tab, the rail shows the personas that are alive beside the Journeys, with their state, and a click opens it | 🟠 Implemented: `b73345fe` |

## Order

TS-1 first, because it pins what must not move and finds what drops a persona key. US-1 and US-2 share the derivation, so
US-1 comes first. US-3 is independent of both and can run beside them.

## Done Condition

The Navigator, in the dev app, sends a turn to a persona and sees it in Activity, in the Personas tab and, collapsed, on
the rail, finishing as a Journey's does, and sees a Journey's Activity unchanged. DS-006 needs nothing of the Core.

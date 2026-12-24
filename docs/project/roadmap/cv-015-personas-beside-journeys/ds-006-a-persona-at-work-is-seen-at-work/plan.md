[< Story](index.md)

# Delivery Story Plan - CV-015.DS-006 A Persona at Work Is Seen at Work

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-23 with D1 as proposed ("Aprovo o plano da DS-006 com D1 como proposto. Pode implementar a DS completa."). Built on 2026-12-23 on branch `cv-015-ds-006-a-persona-at-work`
(TS-1 `940f0c5b`, US-1 `b04c79a0`, US-2 `f557a5d6`, US-3 `7d7ddba6`, then five fixes the validation found, the last `b73345fe`), validated by the Navigator the same day and merged into `main` as `fb14e33c`, closed `done`.

## Delivery Story

A Persona at Work Is Seen at Work. When a turn runs in a persona's continuous conversation or in one of its specific
conversations, the sidebar says so as it does for a Journey: in Activity the persona appears with the running animation,
the state marks and the way to its conversation; in the Personas tab its row carries the same live mark instead of a
fixed one; and the collapsed sidebar shows the personas' icons when the Personas tab is open. Nothing about a Journey's
Activity changes.

## Pull

The Navigator asked on 2026-12-23, validating DS-005 and right after closing it ("Está faltando a implementação da aba
activity na sidebar quando um turno é enviado no fio da persona ou em uma de suas conversas. O comportamento deveria ser
o mesmo da journey (animacao de execucao, icones de estado, etc). Crie uma DS pra isso"). In the same session, using the
dev app, the Navigator added that the personas' icons do not appear when the sidebar is collapsed ("quando eu recolho a
sidebar, os icones das personas nao aparecem"), which is taken in as the third story. The plan of DS-005 had left the
persona out of Activity on purpose (D1); this DS reverses that, at the Navigator's word.

## Objective

In the dev app, the person sends a turn in the Strategist's continuous conversation and moves to a Journey: the
Strategist is in Activity, under Working, with the running animation and what it does now; when the turn ends the row
says Ready until the answer is opened, as a Journey's does, and a failed or interrupted turn says so. The same holds for a
turn in one of its specific conversations, whose line sits under the persona's row. The Personas tab's row shows the same
mark, animated while the turn runs. With the sidebar collapsed and the Personas tab open, the rail shows each persona's
icon with that mark, and a click opens the persona. A Journey's Activity row, its conversations and its marks behave as
before.

## Child Work Packages

- [CV-015.DS-006.TS-1](cv-015-ds-006-ts-1-pin-the-activity-and-find-what-drops-a-persona/index.md)
- [CV-015.DS-006.US-1](cv-015-ds-006-us-1-see-a-persona-at-work-in-activity/index.md)
- [CV-015.DS-006.US-2](cv-015-ds-006-us-2-the-personas-tab-shows-the-same-state/index.md)
- [CV-015.DS-006.US-3](cv-015-ds-006-us-3-the-collapsed-sidebar-shows-the-personas/index.md)

## Prepare

**What exists today, read from the code on 2026-12-23 (not run).** The app's `main` at `2abe8895` (DS-001 to DS-005
merged, none pushed).

- **Activity is built from the Journey registry.** `deriveJourneyActivityInputs` (`src/app/journeyActivityInputs.ts`)
  maps `flattenJourneyRegistry(journeyRegistry)` to rows; `deriveJourneyAgentStatus` gives each row its state from the
  runtime state, the finished-attention record, the turn outcomes and the compaction record, all kept by subject key;
  `activityGroupOf` places it under Working, Need you or Idle (and Pinned). A persona is not in the registry, so it has
  no row.
- **The state a persona's turn leaves is probably already kept.** The persona's place derives its header state with the
  same function from the same records under the persona's key (`selectedAgentStatus`, `App.tsx`), so a turn there is
  most likely tracked as a Journey's is. TS-1 proves it with the real run before anything relies on it.
- **What drops a persona key today.** `recordAdmittedJourneyActivity` returns early for a persona key (a guard of
  DS-001, so a persona never enters the Journeys' recency), so no last-worked time is kept for it;
  `sanitizeWorkedConversations` drops every worked conversation whose Journey is not in the registry, so a persona's
  conversations would not survive a relaunch; the Personas tab's row draws a fixed idle mark
  (`PersonaSidebarSection`, DS-005's `4a40ada1`, commented as fixed until the persona's turn state reaches the sidebar).
- **The collapsed sidebar is a rail of Journey tiles on every tab.** `personasShown` is false when the sidebar is compact,
  so the persona list is never drawn there and the Journey list is, whatever the tab.
- **To be found in TS-1, not assumed.** Whether the turn-completion tone and its announcement, the waiting queue and
  compaction see a persona key; which other maps keyed by the subject drop it.

## Scope

- A persona's row in Activity, derived by the same function and the same inputs as a Journey's, grouped by the same
  states, with the same animation, marks, clock and "what it does now".
- The conversations of a persona drawn under its Activity row as a Journey's are, leading to them, with the same menu.
- The Personas tab's row and the live mark of the place's header agree with Activity.
- Persona conversations worked recently remembered across a relaunch, under the persona's key.
- The collapsed sidebar shows persona tiles on the Personas tab.
- Tests that pin a Journey's Activity row, conversations and marks before any change.

## Non-Goals

- Pinning a persona, or a persona in the Journeys tab, or a Tree of personas.
- Hiding a persona from the sidebar without deleting it.
- Any change to the Core: a persona turn already settles through the runtime the app has.
- The persona's turn notifying outside the app (dock, system), beyond what a Journey's turn does today.
- Persona rows in the collapsed sidebar on the Activity or Journeys tabs.

## Decisions Proposed (D1 to D7), for the Navigator to confirm or change

**D1. Which personas appear in Activity.** A persona appears when it has something to report: a turn running, an answer
not opened yet, a failed or interrupted turn, or conversations worked in the last day (the same window a Journey's
conversation lines use). An idle persona with nothing recent does not appear, where an idle Journey does. Why: a Journey
list is the person's work, a few rows, and Activity lists all of them; the Personas tab holds a dozen or more
personas that would bury them. The alternative, every persona as a row like a Journey, is simple and "the same", and
would put a dozen idle rows in Activity. The Navigator asked for the same behavior as a Journey's; this is the one place
where the proposal differs, and it is the Navigator's to decide.

**D2. One derivation, not a second.** Activity's inputs are produced by the same function for both subjects; the
persona's row is an input like a Journey's, with a persona's name and visual, and `Persona` where a Journey shows its
parents. No second place decides a status.

**D3. The row.** The persona's image, or its glyph, where a Journey shows its visual; the same state mark and clock;
under the same groups (Working, Need you, Idle), mixed with the Journeys by state and not set apart. Choosing the row
opens the persona's place on its continuous conversation, as the Personas tab's row does (DS-005's fix: the row leads to
the persona's own conversation).

**D4. The persona's conversations under its row** are those worked in the last day or at work now, as for a Journey
(CR301). Choosing one opens it in the persona's place. The row's menu is the persona's (Edit…, Set up desk again…, as
the Personas tab's), and a line's menu is the conversation's (Rename, Delete, with the Journey's confirmation).

**D5. The mark is one.** The Personas tab's row and the place's header read the same status as Activity, from the same
derivation, replacing the fixed idle mark. Opening the answer of a finished turn clears Ready as for a Journey.

**D6. Memory across a relaunch.** Last-worked times and worked conversations of personas are kept under the persona's
key and sanitized against the persona list, not the Journey registry; a deleted persona's lines go. They are never
mixed into a Journey's recency (`markJourneyRecent` keeps its guard).

**D7. The rail.** With the sidebar collapsed, the Personas tab shows one tile per persona (image or glyph, the state
mark), in the Personas tab's order, opening the persona on click and with the persona's menu; the other tabs show the
Journey tiles as now. The Search field is not on the rail.

**D7, revised on 2026-12-23 by the Navigator** after the dev app showed a rail that answered a different question on each
tab: "a coluna recolhida e uma so, em qualquer aba". The collapsed rail is one on every tab, the Journeys' tiles as before
with the personas that are alive beside them (the rule of Activity's D1, and the open persona), the personas first, in
Activity's groups; a persona with nothing to report is in the Personas tab only. Built as `b73345fe`, which replaces the
first US-3 (`7d7ddba6`); the mockup's frame C shows the first rule and is superseded by this text.

## What TS-1 Found (2026-12-23)

- **Why the Navigator saw nothing.** Since CR290, sending a turn moves the sidebar to Activity, a persona's turn included
  (`generatePacket`); Activity was derived from the Journey registry alone, so the persona had no row there.
- **The state was already kept.** The send path registers the run, and marks its start and its finish, under the owner's
  key, with no persona guard; the place's header already derived the persona's live mark from it. Nothing of the Core or the
  runtime had to change.
- **A departure from the plan, in how this was proven.** The plan asked for a real persona turn read by the agent. The
  records Activity reads are the frontend's own state, which no real-host test can observe, so TS-1 pins the send path
  instead, and the Core's settling of a persona turn stays covered by the real-host tests DS-001 left
  (`real_host_a_persona_turn_holds_the_persona` and the bridge's). Seeing a real turn in Activity is the Navigator's step.
- **What dropped a persona key**, each lifted by a story with its older pin changed in the same commit: the guard at the top
  of `recordAdmittedJourneyActivity` (US-2), the sanitizers of last work and worked conversations (US-2), the fixed idle mark
  (US-2), Activity's Journeys-only derivation (US-1) and the Journeys-only rail (US-3).
- **The words.** A persona row's second line is `Persona` where a Journey shows its parents, as the appendix says; while a
  turn runs it says what the turn does, as a Journey's does, so the mockup's `Persona · Reading 3 files` reads `Reading 3
  files`. The rail's tile is named `Strategist, Working` (the state label the sidebar already uses).

## Implementation Approach

TS-1 first: tests that pin the Journey's Activity rows, their groups and marks, their conversations and the sidebar's
Journey rail, green on the code as it stands; then a real-turn check that a persona's turn leaves the state Activity
reads, and the list of what drops a persona key. Then US-1 (Activity), US-2 (the Personas tab's row and the persistence)
and US-3 (the rail), each test first. The Journey's derivation is generalized by an input type that both subjects
satisfy, so that Journey rows are produced by the same code path they were; nothing is copied. No Core change, and no new
native command is expected; if TS-1 finds one needed, it is brought to the Navigator before building.

## Test Strategy

- **Pins first (TS-1):** a Journey's Activity input, group and mark for each state; its conversation lines; the compact
  rail's Journey tiles; the sidebar's persistence of Journey recency.
- **Per story:** the derivation yields a persona row for each state and none for an idle persona with nothing recent;
  worked conversations of a persona survive the sanitizer and a deleted persona's go; the Personas tab's row reads the
  derived status; the rail draws persona tiles on the Personas tab and Journey tiles elsewhere.
- **Real run:** one real persona turn on the dev pin proves the runtime keeps its state under the persona's key. The
  agent does not see the app run: the visual result is the Navigator's.
- Suites in a clean environment with a throwaway `HOME`; the manual changes in English and Portuguese in the same commit.

## Validation Route

[test-guide.md](test-guide.md): the Navigator, in the dev app on the rehearsal home, sends a turn to a persona and
watches Activity, the Personas tab and the rail, and checks a Journey's Activity as before.

## Open Questions

- D1, as above.
- Whether a persona's finished turn plays the completion tone as a Journey's does, which TS-1 finds out; the plan proposes
  the same, as the Navigator asked for the same behavior.

## Approval Gate

Implementation does not start until the Navigator approves this plan. Approval confirms D1 to D7 as proposed (or as
corrected), the appendix's words and the mockup, and authorizes local implementation and local commits of the four
stories and binding the dev app to the rehearsal home, nothing else. Pushing, any release, any merge into `main` and
closing stories `done` remain the Navigator's explicit words.

---

## Appendix: the Words for Approval

Held by the stories' tests: a change here is a change there.

| Where | English copy |
|-------|--------------|
| A persona row's second line in Activity, where a Journey shows its parents | `Persona` |
| A persona's row title in Activity, as a Journey's | the persona's name |
| Group labels | the Journey's: `Need you`, `Working`, `Idle` |
| The Personas tab row's state, accessible name | the persona's name and its state, as a Journey's (`Strategist, working`) |
| A persona tile on the collapsed rail, title | `Strategist` and its state when it is not idle |
| The state marks, the clock and what it does now | the Journey's, unchanged |

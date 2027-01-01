[< Refinement Workbench](../index.md)

# RS045 - Persona Fixes and Improvements

**Status:** reopened 2027-01-01 for CR447 (captured, nothing built); before that, closed 2026-12-26 by the Navigator: CR423 done (merge `d0d5d042`); CR424 dismissed

## Framing

Opened by the Navigator on 2026-12-24, the day alpha.45 shipped CV-015 (Personas Beside Journeys). It holds the adjustments
that come from using personas and their desks, one CR at a time, the way RS036 holds Pi's.

The first case is real: the Navigator wants a persona that looks after their own Mirror and runs, at its desk, the
reorganization of the Mirror's personas. Two things in the shipped desk get in the way. Its working agreement says that a
project's work belongs to a Journey and that a desk has no arc, so the agent would send that reorganization to a Journey.
And a desk has no view that shows the state of work in progress: the Canvas was left out of a persona's views by
CV-015.DS-004 (D11), "until a real case".

The criterion the Navigator set on 2026-12-24 decides where a project lives:

> What decides is whose subject it is and where the result stays. Work whose subject is the persona's own craft, and whose
> product is the persona's own documents (an inventory, a plan, a record of decisions), stays at the desk. Work whose subject
> is a territory of the person's life that more than one role enters goes to a Journey, where a stage and a state that other
> roles read matter.

**Horizon, not a CR yet.** The Navigator sees the persona that looks after the Mirror as the forerunner of a persona every
Mirror would have from installation, so that any person can talk with their own Mirror. That touches the Core's template for a
new home (see CR404 in RS034) and is not captured here until the first persona has been used.

## How the Navigator and the Agent Work This RS (agreed 2026-12-26)

The Navigator approved the [scope analysis](scope-analysis.md) and set one way of working for every turn of implementation:

1. **The Navigator commands the start of a turn.** The agent explains the content and scope of the turn's CRs, from what it read in the
   code, and asks the open decisions, with a recommendation for each.
2. **The Navigator answers the decisions and commands the implementation.** Nothing is built before that.
3. **The agent implements** on one branch for the turn, in its own worktree under `~/.cache/`, cut from `origin/main`: tests first and seen
   failing, the full suite and build in a clean environment, one commit per CR. No push, release or publication. It ends by opening the validation.
4. **The validation is step by step**, one step per message, starting with the exact command that opens the dev app from the worktree and the
   home it is bound to (never the production home). A step that fails is fixed and repeated before the next.
5. **When the Navigator says it is validated, the agent closes the turn's CRs:** one merge commit (`git merge --no-ff`) whose English message says
   why the CRs exist, each CR recorded `done` citing that commit, the manual in English and Portuguese in the same change, the canvas redrawn.
   If the merge conflicts or the suite fails on the merged result, the CRs do not close and the Navigator is told. The merge implies no push.
6. **The next turn starts only when the Navigator commands it.**

One branch per turn replaces the repository's one branch per CR, because a turn groups CRs that are validated together (the Navigator, 2026-12-26).
A turn that needs the Core (Turns 5 and 6) waits for the Core release; Turn 4 is the request to the Core, a conversation about what to ask, not
an implementation in the app.

## Scope Analysis

[Request to the Core for CR422 and CR423 (C12 and C13)](core-request-c12-c13.md), 2026-12-26, Turn 4: answered by the Core the same day, Turn 4 closed by the Navigator: C12 and C13 built as CR247 and CR248 in the preview `mirror-mind@0.45.0-next.3`.

[Scope analysis and grouping into implementation turns](scope-analysis.md), 2026-12-26: the eight CRs side by side, what ties them, six proposed turns and what blocks each. A proposal, not an order.

## Change Requests

| CR | Change | Status | Note |
|----|--------|--------|------|
| 418 | [CR418](cr418-tell-the-desk-from-a-journey-by-whose-subject-it-is.md): Tell the Desk From a Journey by Whose Subject It Is | done, merge `0af20fae` (Turn 2, 2026-12-26) | the desk's agreement and the manual, 2026-12-24 |
| 419 | [CR419](cr419-run-a-project-at-a-desk-and-draw-its-canvas.md): Run a Project at a Desk and Draw Its Canvas | done, merge `9e699b17` (Turn 3, 2026-12-26) | builds on CR418, 2026-12-24 |
| 421 | [CR421](cr421-reload-and-order-the-personas-tab.md): Reload and Order the Personas Tab | done 2026-12-26, merged as `4b3432f0` | a Reload personas item in the tab's context menu and the Journeys tab's two order buttons, 2026-12-24 |
| 422 | [CR422](cr422-call-another-persona-inside-a-persona-conversation.md): Call Another Persona Inside a Persona's Conversation | done, merge `df146c6c` (Turn 5, 2026-12-26) | reverses DS-007's D6 for the @ alone and needs one Core change; its four decisions taken by the Navigator, 2026-12-24 |
| 423 | [CR423](cr423-change-a-personas-id-and-name-through-the-core.md): Change a Persona's Id and Name Through the Core | done, merge `d0d5d042` (Turn 6, 2026-12-26) | a Core call that moves every record naming a persona behind a backup, then the app re-keying; three decisions left to the Navigator, 2026-12-24 |
| 424 | [CR424](cr424-set-and-change-what-a-persona-inherits-from.md): Set and Change What a Persona Inherits From | dismissed 2026-12-26 by the Navigator | the field declares and guards but no turn reads it, so what "inherit" does comes first; carries a note to revisit a persona's default model, 2026-12-24 |
| 425 | [CR425](cr425-let-the-agent-draw-a-personas-icon-when-the-desk-is-set-up.md): Let the Agent Draw a Persona's Icon When the Desk Is Set Up | done, merge `0af20fae` (Turn 2, 2026-12-26) |
| 426 | [CR426](cr426-draw-a-desk-file-as-a-link-in-a-persona-conversation.md): Draw a Desk File as a Link in a Persona's Conversation | done 2026-12-26, merged as `4b3432f0` | the click already opens the Desk; the drawing has no base for a persona and bare names are limited to a list of folders, read not seen; the rule for bare names is open, 2026-12-26 |
| 447 | [CR447](cr447-a-persona-conversation-outgrows-its-window-on-the-context-the-mirror-delivers.md): A Persona Conversation Outgrows Its Window on the Context the Mirror Delivers | captured 2027-01-01 | nothing built |

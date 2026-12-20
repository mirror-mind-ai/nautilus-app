[< CV-015](../index.md)

# CV-015.DS-001 - One Persona, End to End

**Status:** 🟡 Planned

Written on 2026-12-20 from the
[exploration handoff](../../../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/index.md),
where it is the walking skeleton the Navigator chose to build first ("Escolho começar pela conversa de
ponta a ponta com uma persona"). Not pulled yet. Its Core stories need the Navigator's authorization
before any work in the Core.

## Outcome

The Strategist, opened from the Personas tab, holds one continuous conversation. Each turn carries a
persona authority envelope, runs with the persona's desk as working folder, receives the Mirror's
context with the persona held and no Journey layer, writes one Pi session and one Mirror Conversation
with no Journey and the persona, and settles through the same turn journal and outbox a Journey turn
uses. Reopening the app resumes the same conversation. The desk is a bare folder inside the Mirror
home, made on first open.

It is the thinnest slice that proves the conversation sync bears a second kind of subject. Journey
conversations do not move, and a seam that forgets to branch is refused by the Core rather than landing
on a Journey.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-001.TS-1](cv-015-ds-001-ts-1-one-subject-module-on-each-side/index.md) | One Subject Module on Each Side | Technical Story | One TypeScript and one Rust module are the only code that knows the reserved prefix: they make a persona key and read any key as a Journey or a persona | 🟡 Planned |
| [CV-015.DS-001.TS-2](cv-015-ds-001-ts-2-the-core-holds-a-persona-conversation/index.md) | The Core Holds a Persona Conversation | Technical Story (Core) | `ensureConversation`, `appendConversationMessages` and `deliverMirrorContext` accept a persona subject, and the reserved prefix is refused as a Journey slug (C1 to C4) | 🟡 Planned |
| [CV-015.DS-001.TS-3](cv-015-ds-001-ts-3-the-core-reaches-the-app-through-a-dev-pin/index.md) | The Core Reaches the App Through a Dev Pin | Technical Story | The `cv-015` worktree embeds the Core branch through a dev pin, and the app's suites pass on it unchanged before any persona code | 🟡 Planned |
| [CV-015.DS-001.TS-4](cv-015-ds-001-ts-4-provision-a-persona-conversation/index.md) | Provision a Persona Conversation | Technical Story | Opening a persona's conversation the first time makes its bare desk, its thread and catalog under the persona key, and one Mirror Conversation with no Journey that holds the persona | 🟡 Planned |
| [CV-015.DS-001.TS-5](cv-015-ds-001-ts-5-run-and-settle-a-persona-turn/index.md) | Run and Settle a Persona Turn | Technical Story | A persona turn runs at the desk with the persona envelope and the held persona's context, and settles in Pi, the journal and the Mirror through the same outbox | 🟡 Planned |
| [CV-015.DS-001.TS-6](cv-015-ds-001-ts-6-prove-the-fences/index.md) | Prove the Fences | Technical Story | Tests show that an unbranched seam is refused by the Core and writes nothing to any Journey, that no Journey-registry consumer receives a persona key, and that a Journey turn is unchanged | 🟡 Planned |
| [CV-015.DS-001.US-1](cv-015-ds-001-us-1-talk-with-a-persona-from-the-personas-tab/index.md) | Talk With a Persona From the Personas Tab | User Story | Clicking a persona opens its conversation beside its prompt; every answer comes from that persona; the conversation is there again after a restart | 🟡 Planned |

## Order

TS-1 and TS-2 come first and can run side by side, in two repositories: TS-1 in the app's worktree,
TS-2 in the Core's branch. TS-3 needs TS-2's commit. TS-4 needs TS-1 and TS-3. TS-5 needs TS-4. TS-6
grows with TS-4 and TS-5, test first, and closes after them. US-1 needs TS-5 and closes the story.

## Decisions to Confirm When the Story Is Planned

- **The reserved prefix.** Proposed: `persona--`, giving keys such as `persona--estrategista`. It
  passes `sanitize_journey_id` and the frontend id pattern, is safe as a folder name on Windows, and a
  double hyphen is unusual in a Journey slug. To check in the plan: that no Journey of this installation
  and no slug the Core accepts today begins with it.
- **Where the skeleton's desk lives.** Proposed: `<Mirror home>/personas/<persona-id>/`, made empty on
  first open. The home already holds an `identity/` folder of the Python era; the plan checks that the
  name does not mislead, and that the home's backup handles an empty folder.
- **What the click does.** Proposed, following CR221's rule that the place is final and what a click
  does grows: the click on a persona opens its place with two views, Conversation and the persona screen
  CR217 built as Prompt. Journal and Settings come in DS-004.
- **Which persona validates it.** Proposed: the Strategist, whose context is not personal. The Navigator
  chooses.
- **One story or two.** Proposed: one Delivery Story with the Core work as its own Technical Story
  (TS-2), recorded in the Core's own workbench too, because the slice is proven only when both sides
  meet.

## Done Condition

Every story above is done. In the dev app bound to a rehearsal home, a turn with the Strategist settles
in all three bodies: its entry pair in the Pi session at the desk, its record `settled` in the turn
journal, and its messages `accepted` in a Mirror Conversation whose `journey` is empty, whose `persona`
is the Strategist and which carries the host authority mark. The conversation resumes after the app
restarts. A Journey conversation in the same app turns exactly as before, and the app's and the Core's
suites are green. A test shows a persona key sent through a seam that was not branched being refused by
the Core and leaving no record in any Journey. The Core changes used are released and pinned officially
before the story's work reaches `main`.

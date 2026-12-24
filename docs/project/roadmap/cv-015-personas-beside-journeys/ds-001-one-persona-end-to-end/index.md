[< CV-015](../index.md)

# CV-015.DS-001 - One Persona, End to End

**Status:** ✅ Done on 2026-12-22. Both parts validated by the Navigator on 2026-12-21; merged into `main` with DS-002 as `81f4d57c`, and the Core's C1 to C4 into the Core's `main` as `18db7eb5` (RS012, CR236, CR237 and CR245, the Core's renumbering of its CR235). Not pushed or released. One reservation: the embedded Core is pinned to a branch tarball, so the app cannot be released until the Core is released and pinned.

Written on 2026-12-20 from the
[exploration handoff](../../../explorations/cv-015-personas-beside-journeys-the-persona-s-desk-and-its-conversation/index.md),
where it is the walking skeleton the Navigator chose to build first ("Escolho começar pela conversa de
ponta a ponta com uma persona"). Rewritten the same day in two parts, at the Navigator's word: "Quero o
esqueleto com a Journey de fixture num home de ensaio. Reescreva o DS-001 em duas partes: o esqueleto
só no app, sem Core, e depois a troca pelas quatro mudanças reais." Pulled on 2026-12-21: Part 1 is
planned in [the plan](plan.md) with [its test guide](test-guide.md), approved on 2026-12-21 with the
six decisions as proposed, built and validated by the Navigator the same day; Part 2 enters the plan as
an addendum when the Core work is authorized. Part 2 was built, validated by the Navigator in the dev
app on 2026-12-21, and waits on the Core release and official pin to reach `main`. The request for the
Core is [core-request-c1-c4.md](core-request-c1-c4.md).

## Outcome

The Strategist, opened from the Personas tab, holds one continuous conversation. Each turn carries a
persona authority envelope, runs with the persona's desk as working folder, receives the Mirror's
context with the persona held and no Journey layer, writes one Pi session and one Mirror Conversation
with no Journey and the persona, and settles through the same turn journal and outbox a Journey turn
uses. Reopening the app resumes the same conversation. The desk is a bare folder inside the Mirror
home, made on first open. Journey conversations do not move, and a seam that forgets to branch is
refused by the Core rather than landing on a Journey.

## Two Parts

The story reaches its outcome in two parts. The first answers the Navigator's main fear early, whether
the sync between Pi, Nautilus and the Mirror bears a second kind of subject, without waiting for a Core
round. The second replaces the borrowed piece with the real one.

**Part 1, the skeleton on a fixture (app only, no Core change).** Everything on the app's side is the
production code from the first day: the subject module, the envelope, the desk as working folder, the
context call with no Journey, provisioning, the turn, the outbox. Only the Mirror's side is borrowed:
in a rehearsal home, a dev-only **fixture Journey** stands in for the persona subject the Core does
not accept yet, so `ensureConversation` and `appendConversationMessages` run for real against the
pinned Core `0.45.0-next.1`. The three bodies are real: an entry pair in the Pi session, a record
`settled` in the turn journal, messages `accepted` in a real Conversation of the rehearsal home's
database. The translation from the persona key to the fixture Journey lives in one place, the
Core-facing side of the Rust subject module, at the host bridge.

What Part 1 does not prove, by construction: the final shape of the Mirror row (in Part 1 the
Conversation belongs to the fixture Journey; in the end it has no Journey and holds the persona), the
persona held for every turn (the doorman still routes, because holding needs C3), and the fail-closed
fence. These are Part 2's.

**Part 2, the swap for the real Core changes.** The four Core changes (C1 to C4) are built in the Core
under their own authorization and reach the worktree through a dev pin. The fixture's translation is
replaced by the persona subject, the fixture code is deleted, the persona is held, and the fence is
proven. The same end-to-end tests from Part 1 run again, now on the real contract.

## The Fixture Is Scaffolding

The fixture is the disguise the product refused (CV-008.DS-003), used only as scaffolding, and held to
three rules:

- **Fenced.** It exists only behind a Rust feature that the release build does not compile, and runs
  only in a dev app bound to a rehearsal or throwaway home. Anywhere else, opening a persona's
  conversation refuses with a plain message.
- **Temporary.** It never reaches `main`. Part 1 lives on the CV branch only; the story reaches `main`
  after Part 2, with the fixture code and its tests deleted, and a source guard showing they are gone.
- **Contained.** The fixture Journey's slug is not the subject key. The key stays `persona--<id>` in
  every app file from the first day; the pinned Core already refuses a double hyphen in any Journey
  slug (`isKebabSlug`, through `addJourney` and the rename), so the fixture uses a slug the Core
  accepts, proposed `fixture-persona-<id>`, and the Journey list hides it.

## Candidate Stories

### Part 1, the skeleton on a fixture

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-001.TS-1](cv-015-ds-001-ts-1-one-subject-module-on-each-side/index.md) | One Subject Module on Each Side | Technical Story | One TypeScript and one Rust module are the only code that knows the reserved prefix: they make a persona key and read any key as a Journey or a persona | ✅ Done |
| [CV-015.DS-001.TS-2](cv-015-ds-001-ts-2-a-fixture-journey-in-a-rehearsal-home/index.md) | A Fixture Journey in a Rehearsal Home | Technical Story | Behind a dev-only feature and in a rehearsal home, a fixture Journey stands in for the persona subject at the host bridge, the only place that translates, and the Journey list hides it | ✅ Done |
| [CV-015.DS-001.TS-3](cv-015-ds-001-ts-3-provision-a-persona-conversation/index.md) | Provision a Persona Conversation | Technical Story | Opening a persona's conversation the first time makes its bare desk, its thread and catalog under the persona key, and one Mirror Conversation through the bridge | ✅ Done |
| [CV-015.DS-001.TS-4](cv-015-ds-001-ts-4-run-and-settle-a-persona-turn/index.md) | Run and Settle a Persona Turn | Technical Story | A persona turn runs at the desk with the persona envelope and a context with no Journey layer, and settles in Pi, the journal and the Mirror through the same outbox | ✅ Done |
| [CV-015.DS-001.TS-5](cv-015-ds-001-ts-5-the-journey-turn-stays-as-it-is/index.md) | The Journey Turn Stays as It Is | Technical Story | Tests pin today's Journey turn before the persona code and stay green after it, and no Journey-registry consumer receives a persona key | ✅ Done |
| [CV-015.DS-001.US-1](cv-015-ds-001-us-1-talk-with-a-persona-on-the-skeleton/index.md) | Talk With a Persona on the Skeleton | User Story | In the dev app on a rehearsal home, clicking a persona opens its conversation beside its prompt, a turn streams and settles, and the conversation is there after a restart | ✅ Done |

### Part 2, the swap for the real Core changes

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-015.DS-001.TS-6](cv-015-ds-001-ts-6-the-core-holds-a-persona-conversation/index.md) | The Core Holds a Persona Conversation | Technical Story (Core) | `ensureConversation`, `appendConversationMessages` and `deliverMirrorContext` accept a persona subject, and the reserved prefix's refusal as a Journey slug is pinned (C1 to C4) | 🟠 Implemented, merged into the Core's `main` (`18db7eb5`), not released |
| [CV-015.DS-001.TS-7](cv-015-ds-001-ts-7-the-core-reaches-the-app-through-a-dev-pin/index.md) | The Core Reaches the App Through a Dev Pin | Technical Story | The worktree embeds the Core branch through a dev pin, the app's suites and Part 1's end-to-end tests pass on it unchanged, and a check refuses a dev pin on `main` | ✅ Done |
| [CV-015.DS-001.TS-8](cv-015-ds-001-ts-8-swap-the-fixture-for-the-real-subject/index.md) | Swap the Fixture for the Real Subject | Technical Story | The bridge sends the persona subject, the context holds the persona, the Mirror row has no Journey and the persona, and the fixture code is deleted | ✅ Done |
| [CV-015.DS-001.TS-9](cv-015-ds-001-ts-9-prove-the-fence-closes/index.md) | Prove the Fence Closes | Technical Story | A persona key sent through an unbranched seam is refused by the Core and writes nothing to any Journey | ✅ Done |
| [CV-015.DS-001.US-2](cv-015-ds-001-us-2-the-persona-answers-every-turn/index.md) | The Persona Answers Every Turn | User Story | Every answer in the persona's conversation comes from that persona, whatever the subject, and the conversation survives the swap | ✅ Done |

## Order

Part 1: TS-1 first. TS-2 needs TS-1. TS-3 needs TS-2, TS-4 needs TS-3. TS-5 is written before the
persona code it guards, beside TS-1, and closes after TS-4. US-1 closes Part 1 with the Navigator's
validation in the dev app.

Part 2: TS-6 can start in the Core as soon as the Navigator authorizes it, in parallel with Part 1,
since it touches only the Core. TS-7 needs TS-6's commit. TS-8 needs TS-7 and Part 1. TS-9 needs TS-8.
US-2 closes the story.

## Decisions to Confirm When the Story Is Planned

- **The reserved prefix.** Proposed: `persona--`, giving keys such as `persona--estrategista`. It
  passes `sanitize_journey_id` and the frontend id pattern, is safe as a folder name on Windows, and the
  pinned Core already refuses it as a Journey slug (a double hyphen fails `isKebabSlug`), which is the
  fence C4 asks for; C4 then pins it with tests and checks the other paths that could write a
  Journey-like row (`mirror identity set journey`, seed, import).
- **The fixture.** Proposed: a Rust feature `persona-skeleton`, off in release builds; the fixture
  Journey `fixture-persona-<id>`, registered with no project path on the first open of a persona in a
  rehearsal home; the translation only in the Rust bridge (`ensure_conversation`, the append, and the
  check of the Journey the Core returns). To check in the plan: whether the frontend outbox calls the
  append through the bridge, so one translation covers both calls.
- **What makes a home a rehearsal home for the fence.** Proposed: the dev app's own binding (DS-011)
  plus an explicit opt-in in the home, so a dev app accidentally bound elsewhere still refuses.
- **Where the skeleton's desk lives.** Proposed: `<Mirror home>/personas/<persona-id>/`, made empty on
  first open. The plan checks the name against the home's `identity/` folder and the home's backup.
- **What the click does.** Proposed, following CR221's rule that the place is final and what a click
  does grows: the click on a persona opens its place with two views, Conversation and the persona screen
  CR217 built as Prompt. Journal and Settings come in DS-004. Outside the skeleton's fence, in Part 1,
  the Conversation view says it is not available yet.
- **Which persona validates it.** Proposed: the Strategist, whose context is not personal.

## Done Condition

**Part 1 closed on 2026-12-21**, validated by the Navigator in the dev app: TS-1 to TS-5 and US-1 are done on the CV branch: in the dev app bound to a
rehearsal home, a turn with the Strategist settles in the Pi session at the desk, in the turn journal
and in the rehearsal home's database, the conversation resumes after a restart, and a Journey
conversation in the same app turns exactly as before with the suites green. Part 1 does not reach
`main`.

**Part 2 validated on 2026-12-21**, by the Navigator in the dev app on the dev pin: the same turn now
settles with a Mirror Conversation whose `journey` is empty, holds the Strategist and carries the host
authority mark; every answer comes from the Strategist, whatever the subject; a test shows a persona key
sent through an unbranched seam being refused by the Core and leaving no record in any Journey; and the
fixture code is gone. TS-7, TS-8, TS-9 and US-2 are done; TS-6 stays implemented on the Core branch.

**The story closes** when the Core changes used are released and pinned officially before the story's
work reaches `main`: the Core branch `rs012-persona-conversations` merged into the Core's `main` on 2026-12-21 (`18db7eb5`) and releases with C5 to C10, the pin returns
to an official Core, and the CV branch merges.

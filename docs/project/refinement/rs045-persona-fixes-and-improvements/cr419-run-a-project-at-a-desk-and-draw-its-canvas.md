[< RS045](index.md)

# CR419: Run a Project at a Desk and Draw Its Canvas

**Status:** captured 2026-12-24; nothing built
**Difficulty (estimated):** large: a way of running a project at a desk, a view the persona's place does not have, and texts in two languages; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-24, with CR418, for the first project run at a persona's desk.
**Manual:** `guide/personas.md` and its pair `pt-BR/guide/personas.md`.

## Friction

Once CR418 lets a craft project stay at the desk, the desk has nothing to carry it: no place for the project's stage, its
decisions and what is left, and no view that shows the person where the work stands. A Journey has both, its state and its
Canvas. A persona's place shows Desk, Journal, Memory and Briefing; the Canvas was left out on purpose.

## Read Before Capturing (2026-12-24), Not Run

- CV-015's outcome of 2026-11-07 promised a Field and a Canvas per persona; the capability replaced them with the desk and
  wrote "The canvas waits for a real case" (`docs/project/roadmap/cv-015-personas-beside-journeys/index.md`). DS-002 decided
  "no `decisions.md`, no canvas" at the desk; DS-004 (D11) kept "No Ariad and no Canvas for a persona" and put Journal where a
  Journey has its Canvas, "the kind of document, on purpose".
- The views are drawn by `src/app/OperationalWorkspaceSwitcher.tsx`; a Journey's Canvas reads `canvas.html` or `canvas.md` at
  the Journey's root, in a sandboxed frame.
- The briefing's `## Desk` section names the main paths of `work/` (the end-of-turn review in `personaDeskAgreement.ts`).

## What Is Wanted

- **A project at a desk.** A project the persona runs has one file of state in `work/` (proposed
  `work/<project>/project.md`): what it is for, its stage, the decisions taken with their dates, what is left and its done
  condition. The briefing's `## Desk` names the projects in progress, the agent reads the open project's file at the start of
  a conversation about it, and the end-of-turn review updates it. A project that finishes says so and leaves the list.
- **The Canvas back.** A persona's place shows Canvas when its desk has a `canvas.html` or `canvas.md`, drawn the way a
  Journey's is, and the agent redraws it whole from the project files when a project moves. With no project, there is no
  Canvas and nothing changes.
- The reversal of DS-004's D11 is recorded with its reason: this is the real case the capability waited for.

## Verify Before Building

- One canvas per desk, showing every project in progress, or one per project. The Navigator chooses.
- Whether Journal keeps its place and Canvas is added beside it, or the order changes.
- Whether a persona's project appears anywhere outside its place (Activity, the Personas tab) or only there.
- Whether `project.md` is a text the app writes, as the Working Agreement is, or a convention the agreement describes and the
  agent keeps.

## Acceptance

- A desk with a project shows its Canvas, drawn from the project's file; a desk without one shows the views it shows today.
- A conversation at the desk about the project starts from its stage and what is left, without the person retelling it.
- A finished project leaves the list in `## Desk` and the Canvas.
- Seen in a dev build by the Navigator with a rehearsal desk, never the production home.

## Falsifier

The Canvas shows a project whose file says something else, or a desk with no project gains a view with nothing in it.

## Not Done

- Everything: nothing is built.

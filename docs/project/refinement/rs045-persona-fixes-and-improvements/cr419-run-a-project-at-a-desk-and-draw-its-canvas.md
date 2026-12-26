[< RS045](index.md)

# CR419: Run a Project at a Desk and Draw Its Canvas

**Status:** captured 2026-12-24; decisions taken 2026-12-26; implemented 2026-12-26 on branch `rs045-turn-3-desk-projects` as `4af33a7f`, awaiting the Navigator's validation
**Difficulty (estimated):** large: a way of running a project at a desk, a view the persona's place does not have, and texts in two languages; the Navigator corrects it
**Driver:** Navigator
**Delivery:** Turn 3 of RS045, branch `rs045-turn-3-desk-projects`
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

## Decisions (2026-12-26, Navigator)

The Navigator accepted the four recommendations:

- **One canvas per desk**, showing every project in progress, as a Journey has one.
- **Canvas after Journal**: the order is Conversation, Desk, Journal, Canvas, Memory, Briefing. Journal keeps the place DS-004
  gave it, and nothing that was validated moves.
- **Only in the persona's place** in this turn: Activity and the Personas tab show nothing new.
- **`project.md` is a convention the agreement describes and the agent keeps.** The app writes no new file; it only reads the
  desk's canvas, as it reads a Journey's.

DS-004's D11 ("No Ariad and no Canvas for a persona") is reversed for the Canvas only, for the reason the capability gave when it
left the Canvas out: it waited for a real case, and a project at a desk is that case. Ariad stays out.

## Built (2026-12-26), Awaiting Validation

- **The agreement.** `personaDeskAgreement.ts` adds two paragraphs to the desk's Working Agreement, in English and Portuguese:
  **A project at this desk** (the folder in `work/`, `work/<project>/project.md` with purpose, stage, dated decisions, what is
  left and the done condition, the projects in progress named in `## Desk`, a conversation about one starting from its file, a
  finished project leaving the list) and **The desk's canvas** (one `canvas.html` at the desk's root while a project is in
  progress, drawn whole from the `project.md` files, with the HTML canvas's theme variables, deleted when the last project
  finishes). The `work/` line and the end-of-turn review name them. **Set up desk again** brings them to a desk set up before.
- **The view.** A new surface id, `deskCanvas`, labelled Canvas, after Journal, shown only while the desk keeps a canvas and the
  Field Chamber's Canvas switch is on; a persona left on it goes back to the Conversation when the canvas is gone. It is never a
  Journey's view (`journeySurfaceAvailability`, `normalizeJourneySurfaceSelection`).
- **The read.** The native command `read_persona_desk_canvas(persona)` finds the desk the Core recorded and reads it with
  `read_journey_canvas_at`, the reader of a Journey's canvas (`canvas.html` in place of `canvas.md`, links and oversized files
  refused with a reason). The app reads it when the persona opens, when its desk changes, when a turn of the persona ends, and on
  ↻. **View in Browser** opens the desk's `canvas.html` through the Field's own command under the persona's subject key.
- **The surface.** `JourneyCanvasSurface` takes `place="persona"`: the drawing, when it was drawn, View in Browser and ↻, and no
  teaching, redraw or standing-instructions block, since the agreement says when to redraw.
- **Manual.** `guide/personas.md` gains "A project at a desk, and its Canvas" and names Canvas in "How do I talk with a persona?";
  `guide/settings.md` names it in the Field Chamber; both Portuguese pairs in the same change.
- **Tests.** `rs045Cr419DeskCanvas.test.tsx` (new), the TS-4 agreement test with the full new texts and a CR419 block, the Field
  Chamber and surface availability tests, and two Rust tests `rs045_cr419_*`. The TypeScript tests were seen red before the
  code; the Rust tests were written before the code and run only after it.
- **Verified in a clean environment:** vitest 554 files, 4815 passed, 13 skipped; `npm run build`; `cargo test` 807 passed, 27
  ignored.

## Acceptance

- A desk with a project shows its Canvas, drawn from the project's file; a desk without one shows the views it shows today.
- A conversation at the desk about the project starts from its stage and what is left, without the person retelling it.
- A finished project leaves the list in `## Desk` and the Canvas.
- Seen in a dev build by the Navigator with a rehearsal desk, never the production home.

## Falsifier

The Canvas shows a project whose file says something else, or a desk with no project gains a view with nothing in it.

## Not Done

- A persona's project outside its place (Activity, the Personas tab), by decision.
- Validation by the Navigator in a dev build.

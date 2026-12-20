[< RS040](index.md)

# CR397: Teach the Canvas to the Agent by an Idempotent Message

**Status:** done 2026-12-20; merge `e916ad7a`
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** branch `cr397-teach-the-canvas`, worktree `~/.cache/nautilus-cr397`
**Manual:** no page changes; `docs/manual/` has no page on the Canvas
**Requested:** on 2026-12-19, when the Navigator opened RS040: the canvas must be taught to the agent idempotently, on the same model as the Journey setup.

## Friction

The agent learns to keep the canvas from a message the app composes and the person sends (`composeCanvasTeachingPrompt`, `composeCanvasRedrawPrompt`, `journeyCanvasPrompts.ts`). It is not the message of the Journey setup: that one inspects what exists, changes only the difference and can be sent again (CR375). The canvas teaching is not known to do the same.

## What Is Known

Read in the code on 2026-12-19, not run.

- Two prompts exist, one to teach and one to redraw, composed with the Journey's name, briefing and language (CV-017.DS-003.TS-3).
- The setup message of CR375 is one message that is safe to send again: it inspects first, changes only what is missing, keeps the person's text and never moves or deletes files. That is the model the Navigator named.
- With HTML (CR396), the instructions the agent keeps in the Journey (`canvas-instructions.md`) would also say how to write it.

## Not Known

Whether the teaching prompt already inspects before it writes, which this record did not test; whether the instructions file is written by the agent or by the app; how the message treats a canvas that already exists, in Markdown or in HTML; where it is offered (the canvas view, the setup message, both).

## To Plan When It Is Pulled

Read the current prompts against the setup message and list the differences. Then one teaching message with the same guarantees, test first on a second round in the same Journey, as CR375 did. Plans after CR396 so it can teach HTML.

## Scope approved (Navigator, 2026-12-20)

One teaching message with the guarantees of the setup message (CR375); it teaches HTML and the theme and has the convention recorded in `canvas-instructions.md`; offered again once the canvas is taught; English and Portuguese. Offered only in the Canvas view, not in the setup message. An existing `canvas.md` is not converted to HTML by the agent on its own: it asks.

## Read against the setup message (2026-12-20)

The teaching prompt of CR343 did not inspect: it said to propose, draw and "record that practice in a file", so a second send could redraw a drawing the person liked or write over instructions the person had edited. The gesture was also offered only while `canvas-instructions.md` was missing, so a taught Journey could not send it again.

## Built (2026-12-20)

- `composeCanvasTeachingPrompt` reads `canvas.md`, `canvas.html` and `canvas-instructions.md` first and changes only the difference: leaves what meets the request, adds what is missing, keeps the person's words, moves and deletes nothing, and says so when nothing was missing. Without a drawing it proposes first, as before; with one it does not redraw and does not convert it to HTML without asking. Existing instructions keep their text and gain only what they lack.
- The HTML and theme paragraph of CR396 is part of it, taught even when no theme is known, with the request to record the convention (`canvas.html`, the `--mirror-*` variables with fallbacks) in `canvas-instructions.md`, so a redraw asked in plain conversation follows it. It states that the Markdown-only rules do not bind `canvas.html`. The language rule still ends the message.
- The Canvas view keeps the gesture once the canvas is taught, as **Teach the agent again…**.
- The approved Portuguese text of CR343 changed in two paragraphs and gained two; its whole-text test was updated by hand.

- **Found in validation: the Canvas buttons did not fill the composer** in one Journey (both Teach and Redraw, in a Journey opened on a conversation whose thread had not loaded; it worked again after leaving the Journey and coming back; other Journeys were fine). It predates this CR. `setJourneyComposerDraft` stores the text under the composer's key but shows it only when the loaded thread is the selected conversation's, so the draft was stored and never shown. `composeCanvasRequest` now writes to `currentComposerDraftKey()` and into the composer directly. The cause is read from the code and from the way the symptom healed, not reproduced; whether the Navigator's Journey was in exactly that state is for him to confirm.

- **HTML is the proposed format (Navigator, 2026-12-20).** Asked why the prompt made the agent focus on Markdown, the finding was that the first version appended HTML as a closing paragraph to a message written for `canvas.md`. The Navigator decided: for a new canvas the agent proposes HTML by default, with Markdown as the simple format. The opening paragraph names both files, the proposal names `canvas.html` first and `canvas.md` only if a simple drawing suits better, the instructions say which file is the canvas, and the rules come in two blocks, one per format, so the Markdown-only ones do not bind HTML. An existing `canvas.md` is still not converted without asking. The approved Portuguese text of CR343 changed again, and its whole-text fixture was regenerated from the new output and read.

Suite: 490 files, 4236 tests; `tsc` and build passed. Not run: the message with a model. Whether the second send changes nothing is for the Navigator to see in two rounds on the same Journey, as CR375 did.

## Closed (2026-12-20)

Closed on the Navigator's word after he ran it in the dev app ("deu certo"): the message with HTML proposed by default, the button filling the composer, and the roteiro he followed. Merged into `main` with `git merge --no-ff` as `e916ad7a`. The suite passed on the merged result (491 files, 4245 tests) and the build passed.

Not reported as seen in this closing: the second round on the same Journey (that the message changes nothing when sent again), the Portuguese and English Journeys side by side, and the composer fix in a Journey opened on a conversation that had not loaded, beyond the one case the Navigator hit. The model's behaviour is for the Navigator's own use to show over time.


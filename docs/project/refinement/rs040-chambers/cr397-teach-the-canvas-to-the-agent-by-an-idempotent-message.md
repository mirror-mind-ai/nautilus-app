[< RS040](index.md)

# CR397: Teach the Canvas to the Agent by an Idempotent Message

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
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

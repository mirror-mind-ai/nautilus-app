[< RS034](index.md)

# CR406: Draw a First Canvas in a Journey Just Created

**Status:** dismissed 2026-12-28: incorporated into CR405, on the Navigator's word
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-21, when the Navigator reshaped RS034 around the first experience of a new person: "criar um canvas inicial em jornadas recém-criadas".

## Dismissed

Folded into [CR405](cr405-improve-how-a-journey-is-set-up.md) on 2026-12-28. The setup message already sends the agent a message; the first canvas is drawn there, only when the Journey has none, so no separate CR is needed. The content and writer questions below are answered in CR405's scope.

## Friction

A Journey that has just been created has an empty Canvas tab. The tab says the canvas is undrawn and offers the message that teaches the agent to draw one (CR397); nothing is on it until the person sends that message and the agent has something to draw from.

## Read in the Code and the Records (2026-12-21), Not Run

- The Canvas draws `canvas.html` when it exists and `canvas.md` otherwise, in a frame where nothing runs (CR396). The file belongs to the agent and the person; the app assigns no meaning to it.
- CV-017.DS-005, "What the Canvas Shows on Day One", considered a strip drawn by the app above an undrawn canvas and was discarded on 2026-12-19: the Navigator said the canvas on the first day was not important and would be done another way. This CR is that other way, and takes nothing from that story.

## What Is Wanted

An initial canvas exists the first time a person opens a new Journey. What it contains, who writes it (the app at creation, or the agent once, at the end of "Start and set up"), and in which format are not decided.

## Verify Before Building

- Whether the app may write a file into a Journey's folder at creation, or only the agent may. CR375's setup already writes the Working Agreement.
- What a new Journey holds that is worth drawing at a glance, since it has no work yet.
- That the first canvas is kept as the agent's own from then on, redrawn whole by the canvas instructions.

## Acceptance

To be written once the content and the writer are decided. Tests first.

## Falsifier

A new Journey still opens on an empty Canvas, or the first canvas is written over a canvas the person already had.

## Not Done

- Everything: nothing is built.

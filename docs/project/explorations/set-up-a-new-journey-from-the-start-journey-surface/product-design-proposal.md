# Product Design Proposal: Set up a new Journey from the Start Journey surface

## Product Intent

A setup flow with no interview and no approval step: the app prepares the folder, the project, process, product files and a day-one strip, the agent writes the briefing, and the Journey's working agreement learns from corrections.

## User-Facing Behavior

Seven themes for configuring a new Journey from the Start Journey surface; ALL SEVEN ARE NOW SETTLED. T2: configuration is a re-runnable pair like the canvas; the guide lives in the app; two levels, ready to talk and complete; the permanent contract lives in the briefing. Language: form field defaulting from the system language; OpenRouter translation with an English fallback; the briefing carries a language section. T1: Start and set up as main action, Start without setting up as secondary; anticipation notice; level guide card in the empty conversation; review gesture in the Journey Briefing panel. Icon: the agent writes only icon.svg, the app rasterizes and validates it, as its own piece of work. T3: mirrored path is a default; subfolder by slug inside the parent's resolved folder; visible root ~/Mirror Journeys; drift offered for review, never repaired automatically. T4: no interview; project, process, product triad with starting files created by the app; end-of-turn review that touches nothing when nothing durable happened. T5: fixed parts owned by the app, written parts by the agent, no approval step; write path and clean-machine run left for build time. T7: day-one strip drawn by the app, canvas instructions only when the work has a shape; the visual vocabulary is its own user story. T6 SETTLED: the app carries no philosophy; the person's identity already carries it; the working agreement's how-to-relate part holds only operational working terms the person can change; corrections to the agent's way of working are learned by the end-of-turn review into process/agreements.md; the Journey's agreements win over the generic identity inside the Journey, with safety and runtime constraints above both. The Navigator's edits to the defaults: the rule stay inside the Journey's folder is REMOVED, because it bothered the Navigator in the past; the working terms are therefore: say what changed after changing files, ask before deleting or moving anything, say when unsure, follow the Journey's language, and a NEW term, at the end of a turn recommend the next command the person can give to continue the work. The notice's consent still says the agent will create and edit files in the Journey's folder, without a boundary to it. HANDOFF FORM DECIDED: the whole design becomes a roadmap plan in the Ariad structure (capability value, delivery stories, user stories, technical stories), not CRs; the visual vocabulary is its own user story. NEXT: hand to Builder to read how this repository's roadmap defines the layers, then draft the plan; nothing is written yet and no CR is opened. Open for build time, collected: write path into the briefing (a new Core call needs its own authorization) and whether the agent reaches the mirror command line on a clean machine; whether set_project_path accepts a folder that does not exist yet; whether a Git parent shows the child folder as untracked; language detection and the OpenRouter translation (key, cost, failure); the counting convention of the strip; whether the agent keeps the end-of-turn review and the precedence of agreements over identity; emoji rendering on WebKit 15 and WebView2; the table parser's silent failure on an empty header row.

## What The Product Should Feel Like

The product should preserve the exploratory shape discovered by Explorer Mode. It should show the user what is happening at the product level, not expose implementation mechanics first.

## Interaction Flow

- User works in Explorer Mode while uncertainty is still alive.
- Explorer surfaces story changes visibly.
- Explorer names attractors and proposes small experiments.
- Explorer proposes Builder handoff only when the user asks or confirms readiness.
- Builder begins only after explicit confirmation.

## Product-Level States

- Exploratory Story active.
- Attractor proposed or accepted.
- Experiment proposal proposed or accepted.
- Builder handoff proposed.

## Acceptance Behavior

- The user can understand what is being proposed without reading implementation details.
- The proposal preserves uncertainty and open questions.
- The proposal gives Builder enough product shape to create roadmap or story plans.

## Explicit Non-Goals

- This document does not define implementation architecture.
- This document does not create delivery tasks by itself.
- This document does not replace Builder planning.

## Open Product Questions

- Which behavior is necessary for the first delivery slice?
- What should remain exploratory after Builder starts?
- What user validation will prove the product behavior works?

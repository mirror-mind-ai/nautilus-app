[< Story](index.md)

# Delivery Story Plan - CV-019.DS-005

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposed on 2026-12-20, after DS-007 closed and `main` was pushed (`f88fcc1e`). Nothing is built.

## Objective

Give the manual its fourth door, `technical/`, in the measure the Navigator simplified on 2026-12-20: read the sources, write short pages,
check by structure, no runs of the questions (nothing here is carried by the agent).

## Prepare

- **What the design already fixed.** `technical/` is the architecture "as a user who wants to understand needs it"; `docs/architecture/`
  stays the builders' record, and the technical pages link to it and never copy it; it stays on GitHub and is not in the bundle.
- **The size of what it distils.** `docs/architecture/` is seven files and about 19,000 words, `app-architecture.md` alone 5,800, and it
  carries the predecessor's history (Nautilus Harness, a Python prototype) beside what is true now. A page that distils it reads the
  code first, as the guide did, and treats the record as a pointer: where the record and the code disagree, the code wins and the
  disagreement is shown to the Navigator.
- **The checks already there reach it by a small change.** The facts test, the structure test and `manual:covers` read the shipped parts
  (`guide`, `reference`, `troubleshooting`); `technical/` is added to what they read, and a guard says it is not a bundle resource.
  The Portuguese check reads the shipped parts only, so `technical/` stays outside the translations, which the plan keeps (a page for people
  who build is read in English).
- **Pages that need no question.** The thirty-one questions are what a person asks the agent; the agent does not read `technical/`, so no
  question belongs to it and none is run.

## Scope, in order

1. **TS-1, `technical/` as a part.** The part is named in the root index and in the three checks, with its red tests (a page with no
   `covers:`, a link that does not resolve, a stated host that disagrees), and the bundle guard.
2. **US-1, how Nautilus is built.** The stack and the layers (`src/app`, `src/domain`, `src/agent`, `src/protocol`, `src-tauri`,
   `mirror-host`, `scripts`), what "thin native shell" means in the code, the Node host the app embeds and how the channels (release, dev,
   eval) differ. About 600 words.
3. **US-2, where a turn goes.** The path of one message: the composer, the native invocation of Pi, Pi's session, what reaches the Mirror
   Core, how a finished turn is settled, and why the app keeps a turn journal. About 700 words, with a plain-text sketch, and links to
   `pi-local-process-boundary.md`, `settlement-durable-state-model.md` and `terminal-aligned-conversation-authority.md`.
4. **US-3, who owns what.** The division the guide gives in one paragraph, here with the seams: what the app asks of the Core, of Pi, of
   the Claude provider it installs and of the voice component, and where each is pinned. About 600 words; closes the open question of the
   capability, "whether `technical/` carries the Core boundary page": it carries it, as this page, and links out for the Core itself.

## The one decision

The reader. **Recommended: a curious person or a first-time contributor**, who knows what the app does and wants the shape of it in an
hour, not the history. It decides the tone and what is left out: no predecessor history, no status of past roadmap items, no code
listings, names of files and functions only where they help to find the code. The other reader, the maintainer who needs the detail, is
served by the record the pages link to.

## Non-Goals

No change to `docs/architecture/` (a defect found there is recorded and shown, and fixed in its own commit). No diagrams drawn as images.
No page for each architecture document. No Portuguese. No question for the agent.

## Gate

Three pages, each with `covers:` naming the code it was read from and a header marking what rests on a document alone; the three checks
read `technical/` and are green; the bundle test still ships nothing of it; suites green on the merged result; the Navigator has read the
three pages on GitHub.

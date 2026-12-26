[< RS045](index.md)

# CR426: Draw a Desk File as a Link in a Persona's Conversation

**Status:** captured 2026-12-26; nothing built; the cause below is read from the code, not seen
**Difficulty (estimated):** small to medium: the base of the check is one value, but what counts as a file name written bare is a rule with a decision in it; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-26: in a chat with a persona, the output does not render a link for the files the agent cites; they are usually files at the desk, and clicking should open them in the Desk.
**Manual:** `guide/personas.md` already promises it ("A link the persona writes to a file at its desk opens it there"); a sentence in the build only if the rule for bare names changes what the person sees.

## Friction

The agent at a desk names its files (`work/…`, `agreements.md`, `journal.md`), and in the conversation they are plain text. The
person has to find them in the Desk by hand. The manual says a link the persona writes to a desk file opens it there.

## What the Code Does Today (read 2026-12-26, not run)

Two steps decide whether a cited file is a link, and the click is the one that already works.

- **The click is right.** `handleChatLocalPath` in `src/app/App.tsx` knows a persona's conversation (`personaOfSubject`): it takes the
  desk's folder as the base and, for a document inside it, opens the persona's Desk at that file (CV-015.DS-004.US-2), outside the
  app only when the Desk view is not shown.
- **The drawing is the one that does not know the desk.** `ConversationTranscript` is given `basePath={selectedJourneyBasePath}`, which
  is `selectedJourneyItem.projectPath`. For a persona, `selectedJourneyItem` is built in `App.tsx` with an id, a name and a breadcrumb and
  **no `projectPath`**, so the base is `undefined`. `LinkifiedText` asks the native side `inspect_local_references({ paths, basePath })`
  which of the candidates are files, and a relative candidate has nothing to be relative to. The desk's folder is in the same file
  (`personaDeskFolderRef`, used by the click) and is not passed to the drawing.
- **What is a candidate is a second, separate limit.** The pattern in `LinkifiedText.tsx` takes a bare relative path only when it starts
  with one of a fixed list of folder names (`docs`, `src`, `scripts`, `src-tauri`, `agentic-method`, `agentic-protocol`,
  `mirror-extension`, `harness`, `artifacts`) and has a slash. `work/…` is not on it, and neither is a bare name with no slash such as
  `agreements.md`. Inside backticks the whole span is a candidate, so `` `work/plan.md` `` is checked and a bare `work/plan.md` is not.
  The same limit holds in a Journey's conversation; a Journey's files named under those folders are why it rarely shows.
- An absolute path to the desk (`~/Mirror Personas/<id>/…`) needs no base, so it should already be a link. If the agent writes those,
  they are not the cases the Navigator is seeing.

So there are two causes, and the report may be either or both: the base is missing, and the names the agent writes are not on the
list. Which of them the Navigator sees is not known until the build reproduces it.

## What Is Wanted

- In a persona's conversation, a file the agent cites that exists at the desk is a link, and a click opens it in the Desk, as a
  Journey's does in its Field.
- The base of the check in a persona's conversation is the desk's folder. A persona with no desk yet, or a desk that is gone, draws no
  link (the check finds nothing) and does not fail.
- A rule for the names written bare (a decision, below).
- A Journey's conversation is unchanged.

## Decisions This Asks Of The Navigator

- **What counts as a bare file name at a desk.** Options: (a) only what has a folder from a list the desk adds (`work`, `docs`) and a
  slash; (b) any word with an extension and an optional folder, checked by the disk (`agreements.md`, `work/plan.md`), which draws more
  links and more native checks per message, bounded as CR344's were; (c) leave bare names alone and ask the agent, in the desk's
  working agreement, to write cited files in backticks or as Markdown links, which is a text change (CR418's file) and no code. The CR
  proposes (b) with a bound, because the person should not have to know how to write a path for it to work, and says (c) is the
  cheaper answer if the Navigator prefers it. (b) also changes what a Journey's conversation draws unless it is limited to the desk.
- **Whether the same rule applies to Journeys.** It is a separate behaviour change for them, with its own test; this CR proposes the
  persona only.

## Tests First

- A persona conversation's transcript is given the desk's folder as base, and a relative reference to a file that exists there is checked
  against it; with no desk, it is not.
- The rule chosen for bare names: the files at the desk named in the examples above become links, and a sentence with words that only
  look like files does not.
- A Journey's transcript keeps its own base and draws what it drew.

## Acceptance

- At a persona's desk, the agent names `work/…` and `agreements.md`, in backticks and bare; each is a link; a click opens the file in the Desk.
- A name of a file that does not exist is not a link.
- Seen in a dev build by the Navigator, in a rehearsal home with a desk, never the production home.

## Falsifier

A word that is not a file becomes a link, or a Journey's conversation draws a link it did not, or a persona with no desk shows an error
where it showed text.

## Not Done

- Everything: nothing is built. The two causes are a reading of the code; the Navigator has not been asked which he sees, and the
  build begins by reproducing it.

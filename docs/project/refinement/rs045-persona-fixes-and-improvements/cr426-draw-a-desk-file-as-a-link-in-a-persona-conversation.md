[< RS045](index.md)

# CR426: Draw a Desk File as a Link in a Persona's Conversation

**Status:** done 2026-12-26; validated by the Navigator step by step in a dev build on macOS, against the rehearsal home `cv017-ds002`; merged as `4b3432f0` (code `78d61425`, `35cea5a3`, `d07e3b72`); not yet in a release
**Difficulty (estimated):** small to medium: the base of the check is one value, but what counts as a file name written bare is a rule with a decision in it; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-26: in a chat with a persona, the output does not render a link for the files the agent cites; they are usually files at the desk, and clicking should open them in the Desk.
**Manual:** no sentence changes: `guide/personas.md` already promised it ("A link the persona writes to a file at its desk opens it there"), and the build makes it true; the page's `covers:` gains `src/app/deskLinksContext.ts` and `src/app/LinkifiedText.tsx`, and its Portuguese pair takes the hash again.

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

## Decisions (the Navigator, 2026-12-26, Turn 1 of RS045)

- **D3. Both.** Code: in a persona's conversation, a bare word with an extension and an optional folder (`agreements.md`,
  `work/plan.md`) is a candidate, checked by the disk against the desk, with a bound per message as CR344's. Text: the desk's working
  agreement asks the agent to write the files it cites in backticks, which bounds a name exactly; that line is CR418's file and is
  written in Turn 2. Backticks are not trusted on their own: a span in backticks is still a link only when the native side finds the
  file, as today.
- **D4. The persona only.** A Journey's conversation draws what it drew. The Navigator sees it as a debt: one rule should hold for any
  reply of the agent in the chat, in a Journey or at a desk. It is captured as [CR428](../rs035-chat-experience-improvements/cr428-one-rule-for-the-file-links-in-an-agents-reply.md), in RS035.
- **Read while answering, not run:** with no base, a relative path is resolved by the native side against the app's own root
  (`harness_root` in `resolve_existing_local_file_at`), so a `` `work/plan.md` `` in backticks at a desk is checked in the wrong place
  today. The desk's folder as the base fixes it in backticks too.

## Tests First

- A persona conversation's transcript is given the desk's folder as base, and a relative reference to a file that exists there is checked
  against it; with no desk, it is not.
- The rule chosen for bare names: the files at the desk named in the examples above become links, and a sentence with words that only
  look like files does not.
- A Journey's transcript keeps its own base and draws what it drew.

## Built (2026-12-26)

- **The reading above was half wrong.** The test written first showed it: the usual pattern in `LinkifiedText.tsx` already takes a
  path with a folder and any extension (`work/plano.md`, `work/icon.png`) and a bare name with a known extension (`md`, `json`,
  `ts`, `html`, among others); the capture had read only the branch for the fixed folders. So the files the Navigator saw unlinked
  were candidates, checked with no base, which the native side answers from the app's own root (`harness_root`), and never found.
  **The cause was the base alone.**
- **The base.** The transcript is given `selectedFieldFolder`, which is the desk's folder for a persona and the Journey's folder
  otherwise, as the Field already uses it; the Journey's value is the one it had (`selectedJourneyBasePath`, removed as unused).
- **Bare names at a desk (D3).** Inside `DeskLinksContext` (`src/app/deskLinksContext.ts`), true around a persona's conversation,
  `parseLinkifiedText(text, { bareFileNames: true })` also offers a bare word with any extension (`icon.png`, `draft.txt`), at most
  `BARE_FILE_NAMES_PER_TEXT` (16) per text; the extension holds a letter so a number is not read, and a name glued to a word, an
  address or a path is not one of its own (checked in code, since the app avoids lookbehind for older WebKit). The disk decides,
  as for every candidate.
- **No desk known.** At a persona whose desk is not known, `checkableLocalPaths` lets only a full path (`/…`, `~/…`, `C:\…`) be
  checked, in bare text, a code span and a Markdown link, so the app's own root never answers for a desk.
- **A Journey's conversation (D4)** is outside the context and reads what it read; a test pins it.
- **One look for a file link (the Navigator, validating, 2026-12-26).** A file in backticks was a link inside the code chip and the
  same file written bare was a link with no chip, side by side in one answer. The bare link now takes the chip
  (`inline-local-path-chip`, drawn as the code chip is, in the link's own colour, with the light themes' raised surface); inside a
  code chip it adds none, and a Markdown link keeps its prose label. Style only, so it also reaches a Journey's conversation,
  where the same two forms existed; what becomes a link is unchanged there (D4). Test: `src/tests/rs045Cr426LinkLook.test.tsx`.
- **The click** was already right (`handleChatLocalPath`, `field_root` knows a persona's key) and is unchanged.
- **Tests:** `src/tests/rs045Cr426DeskFileLinks.test.ts`, written first and seen failing (nine of eleven; two rewritten once the
  first run showed the usual pattern already took `.md` names).

## Acceptance

- At a persona's desk, the agent names `work/…` and `agreements.md`, in backticks and bare; each is a link; a click opens the file in the Desk.
- A name of a file that does not exist is not a link.
- Seen in a dev build by the Navigator, in a rehearsal home with a desk, never the production home.

## Falsifier

A word that is not a file becomes a link, or a Journey's conversation draws a link it did not, or a persona with no desk shows an error
where it showed text.

## Not Done

- Seen running: nobody has; the Navigator validates it in a dev build.
- The backticks line in the desk's working agreement (the text half of D3) is Turn 2's, with CR418.
- The unified rule for every conversation (the debt D4 names) is [CR428](../rs035-chat-experience-improvements/cr428-one-rule-for-the-file-links-in-an-agents-reply.md), in RS035.

## Validated (2026-12-26)

The Navigator sent a message to a persona asking it to cite its desk's files, and saw `agreements.md`, `dossier.md` and
`journal.md` drawn as links and a name that does not exist left as text; both clicks opened the file in the app's Desk, not outside
it. He saw the same kind of link look different (in backticks a chip, bare no chip) and asked for one look; the bare link took the
chip, and the three names then looked the same in the dark and the light theme. The answer in that run came from another persona
than the one expected, which does not matter to the rule.

## Windows Follow-Up (2026-12-26)

Reviewing the RS045 CRs for Windows, by reading and not by running, found one gap in this CR: a network share
(`\\server\share\file.md`) was neither read as a path in the text nor counted as a full path at a desk with no folder known.
Both now hold, with a test seen red first (`rs045WindowsPathsUnc.test.ts`). `~\file` is still not expanded, only `~/file`; a
model rarely writes it on Windows, and it is left as it was.

The same review found the Windows CI's failure of alpha.45 (six `persona_desk` tests whose scratch folder kept the `\\?\`
prefix that the code strips) in two more places, one of them CR423's tests, and held it by a test that reads the two files'
source: they read a path through `platform::canonicalize`. That test cannot fail the way the CI did, since macOS shows no
difference; only a Windows run proves it.

**Manual:** no page lists the forms of path that become a link, so none changes.

[< RS016](index.md)

# CR344: Make a Bare Path with a Space in It a Link

**Status:** done 2026-12-18; validated by the Navigator in the dev app on macOS; merged as `19668857` (code `79e8911f`); not yet in a release
**Driver:** Navigator
**Requested:** on 2026-12-06, in this Journey: "Abra a CR do L3 na RS de improvements". Found by the Navigator in step L3 of [CV-016.DS-003.US-2](../../roadmap/cv-016-nautilus-on-linux/ds-003-a-shell-that-behaves-on-linux/cv-016-ds-003-us-2-links-and-files-open-from-the-app/index.md), on the Linux bench.

## Friction

**Seen:** the agent replied with the full path of a file it had just made in the Journey, written bare in the sentence: `/home/<user>/bench-home/Mirror Journeys/teste-do-app-no-linux/ola.md`. It did not come out clickable. The same path inside backticks did (the Navigator's L3b: "ok").

**Read from the code, on 2026-12-06:**

- A bare path is found by `linkPattern` (`src/app/LinkifiedText.tsx:12`). Its absolute-path branch is `\/[\w .@~+-][^\s<>()]*`: after the first character it accepts anything but whitespace, so the match ends at the first space. Here it is `/home/<user>/bench-home/Mirror`, which is not a file, and the native check (`inspect_local_references`) drops it, so it stays text.
- Inside backticks the whole span is a candidate (`wholePathCandidate`, with a test in `codeSpanPaths.test.tsx`: "spaces, backslashes and any extension included"). A Markdown link with such a destination is handled by `MarkdownLink`. Only the bare form is cut.
- The rule is not about Linux: the Journey folders are named with spaces in the app's own convention (`Mirror Journeys`, and `Mirror Homes`), on macOS and Windows too. It reaches every system.
- What a bare path with a space can end with is not marked: a sentence goes on after the path (`... ola.md and then ...`), so the parser cannot tell where the name stops without asking the disk. The native side already answers "is this a file" for each candidate.

## What was planned

1. **A bare absolute path whose first part does not exist but whose longer reading does, becomes a link.** For each absolute-path match (`/...`, `~/...`, `C:\...`), the parser also offers the longer candidates that continue over the following whitespace-separated words on the same line, up to a bound, and the existing native check keeps the longest one that is a file or folder. Nothing is invented: a candidate is a link only when the native side confirms it, as now.
2. **The link covers the whole path**, so a click opens the file, and the text after it stays text.
3. **A path with no space is unchanged,** and so is a path in backticks or in a Markdown link.
4. **A bound on the work:** a few words past the first space and one line, so a long sentence after a short path does not produce a pile of native calls. The bound is part of the test.

## Tests first

- The parser offers `/home/a/Mirror Journeys/x/ola.md` as a candidate for that text, besides the short one, and keeps the trailing words as text once the longer candidate is confirmed.
- With only the short candidate confirmed (a path that really ends at the space), the text after it stays as text.
- A bare path with no space, in backticks, and in a Markdown link behave as before.
- The number of candidates per path is bounded.

## Built (2026-12-18)

`parseLinkifiedText` (`src/app/LinkifiedText.tsx`) gives a candidate that starts like an absolute path (`/…`, `~/…`, `C:\…`) the longer readings over the next words of the same line, at most `BARE_PATH_EXTRA_WORDS` (4), one space at a time: none past two spaces in a row, and none when the sentence's own punctuation closes the match. The component asks the native check for all of them; `applyVerifiedLocalPaths` makes the longest confirmed reading the one link, drops from the parts after it what it covered, and leaves the rest of the sentence as text. A path with no space, in backticks or in a Markdown link goes the same ways as before. Nine new tests (`src/tests/cr344BarePathWithSpace.test.ts`), six seen to fail first. Suite 476 files, 4118 tests; build clean. The Navigator's open questions were left as bounded: no second space, no line break.

## Validated (2026-12-18)

The Navigator ran the script in the dev app on macOS and reported that the bare path became a link. Clicking it opened the file outside the app, and the cause was read: the Journey used for the test ("Livro antigo", in the rehearsal home) has no registered working folder (its registry entry has no `projectPath`; the folder did not exist until the agent made it), and for a Journey with no registered folder `classify_chat_local_reference_without_journey_root` sends any absolute path to the system on purpose. The Navigator then said to close it.

**Not seen:** the click opening the file inside the Agentic Field, in a Journey whose registered folder has a space in its path (the command to register the folder was offered and not run); the second sentence of the script (a link that ends before "e mais nada"); the backtick control. A header that shows a working folder the registry does not have was noticed and is not captured as a CR.

## Not Done (as planned, before the build)

- It is not scheduled: it waits for that release.
- Nothing is implemented: no branch, no worktree, no test.
- Not decided: a path with two spaces in a row or a trailing space in a folder name, and a path that continues over a line break.
- The file manager's drag, the attachments and everything else in this Journey's links are other CRs.

## Falsifier

In a reply, write a path whose folder has a space, bare, followed by more words: the path is a link to the whole file, the words after it are text, and a click opens the file. A path that ends exactly at a space keeps the shorter link. A sentence of many words after a path makes a bounded number of native calls. If the bare path is still cut at the space, or a link covers words that are not part of the path, this CR reopens.

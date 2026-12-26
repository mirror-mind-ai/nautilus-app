[< RS035](index.md)

# CR428: One Rule for the File Links in an Agent's Reply

**Status:** captured 2026-12-26; nothing built; technical debt left by CR426
**Difficulty (estimated):** medium: the rule is small, but it touches every conversation and its Journey side has to be tested on a real Journey
**Driver:** Navigator
**Delivery:** none yet
**Requested:** by the Navigator on 2026-12-26, while deciding CR426: that the rule for what becomes a file link should hold for any reply of the agent in the chat, in a Journey or at a persona's desk, and that this be noted for a later CR to pay.
**Manual:** a sentence in the page that says how links in the chat work, if the rule changes what a person sees in a Journey; its Portuguese pair the same turn.

## Friction

CR426 made a persona's conversation draw the files the agent cites at its desk, and left a Journey's conversation as it was (the Navigator's D4), so
the two now follow different rules for the same agent output. The difference is the debt.

## What Is Known (read and built in CR426, 2026-12-26)

- **What is offered as a candidate.** In a Journey's conversation: a path with a folder and an extension, and a bare name only with a known
  extension (`md`, `json`, `ts`, among others); the disk decides. At a desk (`DeskLinksContext`): also a bare word with any extension, at most
  16 per text. The two readings live in `parseLinkifiedText` (`src/app/LinkifiedText.tsx`) with an option.
- **Where a relative path is looked for.** A persona's conversation is given the desk's folder (`selectedFieldFolder` in `src/app/App.tsx`). A Journey's is
  given the Journey's own folder. When a Journey has no registered folder the base is empty, and the native side then resolves a relative path against
  the app's own root (`harness_root` in `resolve_existing_local_file_at`), which is not the Journey's place. CR426 removed that for desks
  (`checkableLocalPaths`) and not for Journeys. **Read, not seen:** whether a Journey with no folder shows the same wrong lookup was not tried.
- **How it looks.** One look for a file link, bare or in backticks, was built in CR426 for every conversation, since the style is shared.
- **The click** already differs only by where it opens: the Field for a Journey, the Desk for a persona (`handleChatLocalPath`).

## What Is Wanted

- One rule, in one place, for what an agent's reply turns into a file link, with the context (a Journey, a persona's desk) supplying only its base folder.
- The Journey's bare names of any extension become candidates on the same terms as the desk's, with the same bound, if the Navigator confirms that is wanted
  there (a Journey's replies cite more than files: version numbers and domains must not become candidates).
- No relative path is checked against the app's own root in any conversation.

## Decisions This Asks Of The Navigator

- Whether a bare name with any extension is right for a Journey, or the Journey keeps the known-extension list.
- What happens with a Journey that has no folder: no relative link, as at a desk with none.

## Tests First

- The same reply text gives the same candidates in a Journey and at a desk, apart from the base.
- A Journey with no folder checks no relative name.
- A number, an address or a version is not a candidate in either.

## Acceptance

- In a Journey's conversation, a file the agent cites by a bare name is a link when the file is in the Journey's folder, and not otherwise; seen in a dev build by
  the Navigator, in a rehearsal home, never the production home.

## Falsifier

A word that is not a file becomes a link in a Journey's conversation, or a link a Journey drew before disappears.

## Not Done

- Everything: nothing is built.

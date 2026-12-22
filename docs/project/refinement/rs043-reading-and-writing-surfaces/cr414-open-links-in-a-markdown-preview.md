[< RS043](index.md)

# CR414: Open Links in a Markdown Preview

**Status:** captured 2026-12-22; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.

## Friction

In the preview of a Markdown file, links appear without emphasis and do not open. That makes it hard to move between a Journey's files.

## Read Before Capturing (2026-12-22), Not Run

The preview renders Markdown in the app's Field and Canvas. Whether links are dropped by the renderer or only left unstyled was not read. Not run.

## What Is Wanted

Links in the preview are visible as links and open the target: a file in the Journey opens in the preview, an address opens in the browser. The rule that file paths are clickable when written in full from the Journey's root (already in the Journey's memory, to be confirmed on the installed version) applies here too.

## Verify Before Building

Which renderer the preview uses, and how it treats relative links to other files. Whether the rule about full paths was confirmed in the installed version.

## Acceptance

A link to another file of the Journey opens that file; a web address opens the browser; a missing file says so; nothing executes.

## Falsifier

A link that does nothing, or a link that opens a file outside the Journey.

## Not Done

- Everything: nothing is built.

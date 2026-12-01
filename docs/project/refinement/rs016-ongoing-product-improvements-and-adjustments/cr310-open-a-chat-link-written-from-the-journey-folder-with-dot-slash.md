[< RS016](index.md)

# CR310: Open a Chat Link Written from the Journey Folder with "./"

**Status:** done 2026-11-30, validated by the Navigator (PR #39, `3b2be78e`, in alpha.31); earlier: merged (`3b2be78e`) and in the alpha.31 build; waiting for the Navigator's validation
**Driver:** Rodrigo (`rodrigoimmaginario`), external contribution; evaluated and merged by the assistant
**Requested:** contribution [PR #39](https://github.com/mirror-mind-ai/nautilus-app/pull/39), found in daily use on alpha.29 and
not new in it; merged on the Navigator's word, 2026-11-30 ("sim, mesclar", with PR #38). Merge commit `3b2be78e`; the
author's commit is `031ae54c`.

## Friction

An agent made a file and wrote a link to it from the Journey folder: `[estudo interativo](./painel/modelos.html)`.
The chat drew it as a link, and a click answered "File could not be opened: Artifact path is outside the visible
Journey workspace", although the file was in the folder. Two checks disagreed: the one that decides whether to draw a
link (`inspect_local_references`) resolves `./` against the Journey folder and finds the file; the one the click asks
(`classify_chat_local_reference`) hands the path to `validate_document_relative_path`, which refuses any `.` step as
it refuses `..`.

## What Changed

One line in `classify_chat_local_reference_at_with_home` (`src-tauri/src/main.rs`): before a relative path is judged,
the steps that stay where they are are dropped, so `./docs/guide.md` is `docs/guide.md`, also written with
backslashes or as `docs/./guide.md`. `validate_document_relative_path` is not touched.

Still refused, by the same test: a path that leaves the folder (`./../x`, `./docs/../../x`), a missing file, a folder,
`./` and `.`. A file the Agentic Field omits (`./.tmp/design/mockup.png`) still opens outside the app, as CR273 left it.

Test, the author's and written first: `routes_a_path_written_from_the_journey_folder_like_the_same_path_without_the_dot`.

## Evaluation

Diff read in full (one line and one test). Run by the assistant on the PR's branch in its own worktree: `cargo test`
599 passed, 12 ignored, 0 failed, with the new test among them. Merged into `origin/main` without conflict before
the merge. The PR's own CI, on Windows and macOS, passed. The author's evidence is on installed DEV builds on Windows:
alpha.28 and alpha.29 refuse the click on a `./` link, the branch opens the file in the Agentic Field.

Not seen by the assistant in a running app, and not run on macOS by the author. With the Agentic Field off the click
opens the file outside the app through `open_local_reference`, which already resolved `./`; the test checks that
resolution and nobody clicked it in an installed build. An HTML file has no preview in the Field, so "Open file" is
still needed to see it; that is how the link without `./` already behaves.

## Falsifier

In a Journey with a configured folder, ask the agent to write a link to a file in it with `./` (or write the line in
a message): the click opens the file in the Agentic Field, and the same link without `./` still does. If it still
answers "outside the visible Journey workspace", this CR reopens.

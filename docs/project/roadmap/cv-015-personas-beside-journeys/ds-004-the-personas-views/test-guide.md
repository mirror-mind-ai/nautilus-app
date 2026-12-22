[< Story](index.md)

# Test Guide - CV-015.DS-004 The Persona's Views

## Automated Validation

Every command runs in a clean environment with a throwaway `HOME`, from the worktree `~/.cache/nautilus-cv015` on the
branch `cv-015-ds-004-the-personas-views`; cargo and vitest never in parallel.

```bash
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx tsc --noEmit -p .
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vitest run
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" HOME="$T" TMPDIR="$T" npx vite build
# from src-tauri, with the machine's CARGO_HOME and RUSTUP_HOME passed explicitly
CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test
MIRROR_HOST_RUNTIME=~/.cache/nautilus-cv015/.mirror-host/runtime/darwin-x64 \
  CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test -- --ignored real_host
# in the shared checkout, after any roadmap or manual edit
npm run -s roadmap:check
npm run -s manual:translations
```

What each story adds, as planned:

| Story | Tests |
|-------|-------|
| TS-1 | On temporary folders: the journal read from the recorded desk; no desk, a gone desk and a missing `journal.md` each answered in words; a `journal.md` that is a link out of the desk, an oversized file and a binary file refused as the bounded read refuses them; the answer carries the file's modification time; the command takes only the persona id; `open_persona_desk` refuses when there is no desk or it is gone |
| TS-2 | The four views in order; the place opens on Conversation; what Journal and Settings show for a desk none, ready and gone; the view remembered per persona for the session; a draft kept across a switch and the unsaved mark; a save refused on a stale reading keeps the draft |
| TS-3 | Written first: a Journey's altitude switcher and operational views, its view memory's keys, and the dialog opened by a persona's name beside an answer, pinned. After: no persona key reaches `journeyViewMemory`; the dialog keeps its fields and its doors; the place's Prompt no longer opens the dialog |
| US-1 | The Journal view drawn for each state with the appendix's words (`renderToStaticMarkup`); it reads again when a turn of its persona ends and on Reload; the manual's new question and its Portuguese pair |
| US-2 | The four tabs; Prompt edits the prompt alone and Save sends only it; Settings saves name, description and keywords together, applies the image at once, shows the desk's folder and its actions, the briefing read only and the deletion's door; the manual's changed and new questions and their pair |

## Navigator Validation

Prepared by the agent: the dev app built from the worktree, bound to `~/Mirror Homes/cv015-personas-p2`, the current
binding kept beside and restored afterwards. The Strategist has a desk there (`~/Mirror Personas/strategist`); one persona
of the home has none (the agent names which in the turn that asks for validation).

| Step | The Navigator does | Pass | Fail |
|---|---|---|---|
| 1 | Opens the Strategist from the Personas tab | Its place opens on Conversation, with Conversation, Journal, Prompt and Settings beside each other | Fewer views, another order, or a dialog opens |
| 2 | Opens Journal | The desk's `journal.md` is drawn as the file has it, with the date it changed and the line under the title | Another file, an empty view while the file has lines, or a path the person did not set |
| 3 | Back in Conversation, tells the Strategist something worth a passage (a decision about Maestro with its reason), waits for the turn to end, opens Journal | The new passage is there without Reload, if the persona wrote one; if it wrote none, Reload shows the file as it is and the turn's last line says nothing was told | The view shows an older file than the disk's |
| 4 | Opens Prompt, changes a word, opens Settings and returns | The change is still there and the Prompt tab is marked unsaved; Discard brings the prompt back | The change is lost, or saved without Save |
| 5 | In Settings, changes the description and saves | It is saved; reopening Prompt shows the prompt untouched; the dialog from a name beside an answer shows the new description | The prompt changed, or the save asks for nothing changed |
| 6 | In Settings, uses Open desk folder | The desk's folder opens in Finder | Another folder, or nothing |
| 7 | Reads Settings' Briefing | The briefing the agent wrote, read only, with the line saying who writes it | An editor, or a Journey's briefing |
| 8 | Opens the persona without a desk, its Journal and its Settings | Journal says there is no desk yet with Start and set up; Settings shows Prompt's fields and the desk as none | An error, or Prompt and Settings refused |
| 9 | Opens a Journey | Its altitudes and views are as before, on the view it was left on | A persona's view, or the Journey's view memory lost |
| 10 | In a Journey conversation where a persona answered, clicks the persona's name | CR217's dialog opens over the conversation | The app leaves the Journey for the persona's place |

## Evidence

The agent's suite results and the Navigator's result for each step are recorded here after validation.

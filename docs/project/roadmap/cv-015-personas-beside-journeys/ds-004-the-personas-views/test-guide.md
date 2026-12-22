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

**Built on 2026-12-22** on the branch `cv-015-ds-004-the-personas-views`, one commit per story: `784ba2fc` TS-3's pins
(written first, green on the code before any change), `7fda8366` TS-2, `880215e3` TS-1, `c6505db1` US-1 (with the manual's
journal question), `0a379cf2` US-2 (with the manual's changed and new questions), `84695055` TS-3's fences. In a clean
environment with a throwaway `HOME`, on the dev pin's runtime (`665061c1`): `tsc` clean; vitest 519 files, 4,598 passed
(11 skipped); `vite build` green; cargo 778 passed (25 ignored); 17 real-host tests passed; `npm run manual:translations`
shows no Portuguese page behind. The baseline before any change was green (vitest 4,557; cargo 772 on the merged `main`).

Found while building, and what was done:

- **A persona's key was written into the Journey view memory.** Leaving a persona's place made the effect that keeps each
  Journey's last tab remember `persona--<id>`, and the preference file kept it: the dev app's files held
  `persona--strategist` and `persona--estrategista` in `journeyViewById` since DS-001. Harmless (the entry was never read
  for a Journey), but against D9. TS-3's fence now keeps it out; the entries already written drop when the preferences are
  next read, as every id the registry does not know does.
- **Two older tests pinned source text the story changed on purpose.** CR224's test read the image change by its names inside
  the dialog; the change moved into `usePersonaImageChange`, shared with Settings, and the test now reads the same behaviour
  there. DS-001's test said the place offers two views; it now says the shown view is selected, Prompt beside it. A
  CV-017 test pins the dialog's input rule byte for byte, so the views have a rule of their own instead of joining it.
- **Words kept where the dialog has its own.** The image note is a property of the shared control: the dialog keeps "Kept
  on this device, not in Mirror. Saved as soon as you choose it, apart from the Save below." and Settings says the
  appendix's. The tabs keep the app's existing pill style rather than the mockup's underline.
- **Doors that open the conversation open Conversation.** Set up desk again (from the row's menu or Settings) and a memory's
  way back show the Conversation view whatever view the place was left on; choosing the persona in the sidebar shows the
  view it was left on (D9).

Prepared for validation: the dev binding is `~/Mirror Homes/cv015-personas-p2` (the previous one, `cv017-ds002`, kept as
`runtime-home.v2.json.before-cv015-ds004`). The persona without a desk for step 8 is **Writer**.

**The Navigator's result, 2026-12-22.** Steps 1 to 10 passed in the dev app, the light themes included, after a contrast
fix found on the way (`e528edf9`: the tabs had joined the light themes' white ink for transparent buttons). Using the views,
the Navigator asked for three changes before the story closes: the Desk should be what a Journey's Field is; the prompt
belongs in Settings and the briefing deserves its own tab; Journal's Reload should be an icon, and its Open desk folder is
not needed beside the folder link in the header. They also asked why a Journey is a chamber turned on in Settings and a
persona is not. The design that answers them is being reorganized before any change; the story stays open.

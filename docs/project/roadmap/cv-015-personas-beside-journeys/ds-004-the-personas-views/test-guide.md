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

What each story adds, in the revision:

| Story | Tests |
|-------|-------|
| TS-1 | On temporary desks: the Field's root resolved from a persona's subject key to the recorded desk; no desk and a gone desk answered in words; an escape from the desk refused; a Journey id resolved through the registry as before; the conversation's link classification resolving a desk file; `open_persona_desk` gone |
| TS-2 | Labels by place; a persona's views by chamber (off: Conversation alone; on: Conversation, Desk, Journal, Memory, Briefing); never Ariad; the view and the Desk's tree remembered per persona for the session; the drafts gone |
| TS-3 | Before: a Journey's switcher labels and order, its Field root and its remembered tree, pinned. After: no persona label, view or Desk tree reaches a Journey or the Journey view memory; CR217's dialog keeps its fields, words and doors |
| US-1 | The Journal's bar with ↻ and without Open desk folder; shown only with the chamber on; Memory saying it is coming soon with the appendix's words; the manual's line and its pair |
| US-2 | The Desk drawn by `JourneyDocumentationBrowser` with the persona's root; its no-desk and gone states with the appendix's words; a desk link from the conversation opening in the Desk |
| US-3 | The Briefing view from `BriefingDocument` with the persona's words and without the Journey's checks; Edit… on the row's right-click opening the form to edit; ＋ opening the same form to create; the id read only when editing; Set up desk again… in the header's ⋯; a persona's name beside an answer selecting its place on its last view; no Prompt or Settings view; the manual's questions and their pair |
| US-4 | Settings › Chambers with the appendix's words; the persisted id unchanged; a persona's place without a row of views when the chamber is off; the manual's chamber question and its pair |

## Navigator Validation

Prepared by the agent: the dev app built from the worktree, bound to `~/Mirror Homes/cv015-personas-p2` (the binding read
at launch, so a running `tauri:dev` is closed first), `cv017-ds002` kept beside and restored afterwards. The Strategist has
a desk there (`~/Mirror Personas/strategist`); Writer has none. The Field Chamber is on, except in step 2.

| Step | The Navigator does | Pass | Fail |
|---|---|---|---|
| 1 | Opens the Strategist from the Personas tab | Conversation, Desk, Journal, Memory and Briefing stand where a Journey's views stand, with the Journey's icons, opening on Conversation | Another order, a Prompt or Settings tab, or a dialog opens |
| 2 | Turns the Field Chamber off in Settings, opens the Strategist and a Journey, turns it back on | Both show their conversation alone, with no row of views; the card says Field Chamber and names the views of both places | The persona keeps its views, or the words still name only Journeys |
| 3 | Opens Desk, expands `work/`, opens the file there and takes it to the composer | It behaves as a Journey's Field, rooted at the desk | Another folder, an error, or an action missing |
| 4 | In Conversation, clicks a link the Strategist wrote to a file at its desk (ask it for one if none) | The file opens in the Desk | Nothing, an error, or the Finder only |
| 5 | Opens Journal | The journal as written, the date it changed, ↻ in the bar and no Open desk folder | A text button, or Open desk folder |
| 6 | Opens Briefing | The briefing the agent wrote, read only, with ↻ and Set up desk again | An editor, the Journey's checks, or a Journey's briefing |
| 7 | Right-clicks the Strategist's row and chooses Edit…, changes the description, saves; then clicks ＋ in the Personas tab and cancels | The persona's form, with the id read only, prompt, name, description, keywords, image and Delete; the save is kept; ＋ opens the same form to create, the id typed, the image waiting | No Edit…, a field missing, or two different forms |
| 8 | Opens Writer's Desk, Journal and Briefing | Each says there is no desk yet and offers Start and set up | An error, or an empty view without words |
| 9 | Opens a Journey | Its altitudes, views, Field and the tab it was left on are as before | A persona's label or view in a Journey |
| 10 | Opens the header's ⋯ in the Strategist's place | Set up desk again… where a Journey shows Set up this Journey again… | Missing, or a Journey's words |
| 11 | Leaves the Strategist on Journal, opens a Journey conversation where the Strategist answered, clicks its name beside the answer | The Strategist's place opens on Journal, as its row in the sidebar would | A dialog opens, or the place opens on another view |
| 12 | Opens the Strategist's Memory | It says it is coming soon: what Mirror learns with Strategist, in any Journey, will be here | An error, or a Journey's memories |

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

**The Navigator's result, 2026-12-22.** The first round's steps 1 to 10 (their table is in this file at `deaa249d`) passed in the dev app, the light themes included, after a contrast
fix found on the way (`e528edf9`: the tabs had joined the light themes' white ink for transparent buttons). Using the views,
the Navigator asked for three changes before the story closes: the Desk should be what a Journey's Field is; the prompt
belongs in Settings and the briefing deserves its own tab; Journal's Reload should be an icon, and its Open desk folder is
not needed beside the folder link in the header. They also asked why a Journey is a chamber turned on in Settings and a
persona is not. The revision that answers them, agreed in direction by the Navigator the same day with the chamber named Field Chamber,
is in [the plan](plan.md) and [the mockup](mockup.html), approved by the Navigator the same day with corrections to D6, D7
and D10.

**The revision, built on 2026-12-22** on the same branch, on top of `1627724e`, one commit per story: `e352c324` TS-3's new
pins (written first, green on the code before any change), `6fb97fd0` TS-2, `01428b16` TS-1, `b4f9bcc9` US-4 (with the
manual's chamber question), `c9842dfe` US-2, `f0a5a9c1` US-1, `e833393e` US-3 (with TS-3's new fences and the manual's
rewritten questions). In a clean environment with a throwaway `HOME`, on the dev pin's runtime (`665061c1`): `tsc` clean;
vitest 521 files, 4,619 passed (11 skipped); `vite build` green; cargo 781 passed (25 ignored); 17 real-host tests passed;
`npm run manual:translations` shows no Portuguese page behind.

Found while building the revision, and what was done:

- **Leaving a Journey for a persona would have remembered the persona's tab for the Journey.** The effect that keeps each
  Journey's last tab read the presented surface, which is now the persona's on the render that arrives at it. It reads the
  Journey's own surface instead (`journeyOwnSurface`), and TS-3 pins it.
- **A Journey's reads never run under a persona's key.** Field, Canvas, Memory and Briefing each have a persona's own view in
  the same position, so the Journey's flags that start their reads now hold only without a persona; two older tests (CV-012
  and CR394) take the guard.
- **The chamber's card names Memory in a persona too**, since the Navigator's correction put Memory there; the appendix and
  the mockup's frame E say the same.
- **The Desk names its root for the persona** (`Strategist's desk`) through a new optional root label on the Field's browser;
  a Journey's root keeps its folder's name.
- **A persona's name stays a name once the persona is gone**, decided against Mirror's list once it is read; before that,
  every name leads to its place.
- **What the first round removed** (D9): `PersonaPlaceEditor.tsx`, the four views, the drafts and their stale-save words,
  the place's own tabs and their CSS (with the light-theme opt-out the contrast fix had added), and `open_persona_desk`.
  `PersonaScreen` came back to its form on `main` and then became the one form of D6; CR224's test came back to `main`'s.

Prepared for validation: the dev binding is still `~/Mirror Homes/cv015-personas-p2` (`cv017-ds002` kept as
`runtime-home.v2.json.before-cv015-ds004`). The persona without a desk for step 8 is **Writer**. A running `tauri:dev` must be
closed before opening, since the binding is read at launch.

**The Navigator's result on the revision, 2026-12-22.** All 12 steps passed in the dev app. One finding on the way: the
Journal sat in a 760px centred column while the Briefing uses the tab's width; the cap went (`8d537462`) and the Navigator
validated it. Closed `done` by the Navigator's word, merged into `main` as `dcb1fec7` with `--no-ff`; the suite on the merged
result passed in a clean environment (521 files, 4,620 tests). Not pushed or released.

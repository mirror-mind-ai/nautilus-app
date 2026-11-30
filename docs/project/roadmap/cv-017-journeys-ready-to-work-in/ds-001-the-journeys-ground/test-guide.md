[< Story](index.md)

# Test Guide - CV-017.DS-001

This story changes behavior, so it is built test first. What the agent proves is in the automated
section; what only the Navigator can see is in the Navigator section. Nothing here runs against the
production Mirror home or among the Navigator's real Journeys.

## Aggregate Validation

The Delivery Story passes when every child story below passes and the Done Condition of
[the story](index.md) holds in the dev app: a Journey created under a test folder has its folder at the
planned path with the five files, is registered with the Core with that path, and its first turn runs
there, while no existing Journey's folder was moved, created or changed.

## Child Work Packages

- CV-017.DS-001.TS-1
- CV-017.DS-001.TS-2
- CV-017.DS-001.TS-3
- CV-017.DS-001.US-1
- CV-017.DS-001.US-2

## Automated Validation

All commands run from a clean environment, as the machine policy requires. The first one is taken
before any change, as the baseline.

```bash
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx vitest run
T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T npx tsc --noEmit -p .
(cd src-tauri && T=$(mktemp -d); env -i PATH=$HOME/.cargo/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin HOME=$T TMPDIR=$T cargo test)
env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$(mktemp -d)" npm run -s roadmap:check
```

The frontend build (`npx vite build`) runs before `cargo test`, and the two suites never run at the same
time. Pass: every suite green, `roadmap:check` prints `Mirror Desktop roadmap: READY`, and the counts at
the end are the baseline plus the tests this story added. Fail: any red test, any count that dropped, or
a baseline that was not green before the first change.

Per story, the tests the agent writes first:

| Story | Test | What it asserts |
|-------|------|-----------------|
| TS-1 | Rust, temporary folders | the planned path under a parent with a registered folder, under a parent with none (neutral folder), and for a root Journey, with the shared root and with `~/Mirror Journeys`; what is there now for each of nothing, an empty folder, a folder with files, a file and a link; a link at any level and a path inside the Mirror home are refused; nothing is created |
| TS-2 | Rust, temporary folders | the five files exist with the constant's text after a run on nothing; only the missing ones are created in a folder that holds some, and the existing ones are byte for byte as they were; a link or a non-folder at the planned path or at a level to create makes nothing; the reply lists created and left alone; the constant has its own test; the census reads 133 |
| TS-3 | Vitest, `journeyMutation.ts` and a source assertion on `App.tsx` | the folder step comes before `create_journey` and the registration carries the folder's path; a refused registration keeps the folder and the message names it; a second attempt with the same slug finds the folder and succeeds; an existing Journey with no folder creates nothing |
| US-1 | Vitest, `renderToStaticMarkup` | the form shows the planned folder and follows the parent and the slug; both choices; the note when the folder exists; the note naming the files that will be added; light themes on `--ui-text` and `--ui-muted`; the legacy WebKit gate |
| US-2 | Vitest, source assertion | no change to the Agentic Field is needed; if one is, it is recorded as a finding |

## Navigator Validation

Before the first dev run the agent reads, without changing it, which Mirror home the dev app is bound to,
and says so. The run starts only when that home is a throwaway one and the Navigator has named the test
folder.

Setup, by the Navigator's word: a throwaway home made with `scripts/dev_ts_home.mjs`, a test folder the
Navigator chose, then `npm run tauri:dev`. The dev data folder is
`~/Library/Application Support/ai.mirrormind.nautilus.dev`. The bundled `Nautilus for Mirror Dev.app` is
an old build and is not a valid test.

| Story | The Navigator does | Expected observation | Pass | Fail |
|-------|--------------------|----------------------|------|------|
| US-1 | Open New Journey, select a parent, type a name | The form names the folder it will create inside the parent's folder; it changes when the parent or the slug changes | The path shown is the path made in the next step | The form shows one path and another is made, or it shows nothing |
| US-1, TS-1 | Type a slug whose folder already exists in the test folder and holds a file (an empty folder is used, and the form says it is empty) | The form says the folder exists and does not create there unless chosen | The Journey is not created in that folder by default | The existing folder is used without being chosen |
| TS-2, TS-3 | Create the Journey with "Create a folder for me" | The folder exists with `project/`, `process/` and `product/` and five files before or as the Journey appears; its first turn runs in that folder | The files hold the tested text, the name and the description | A file is missing, empty, or the turn runs in another folder |
| US-1, TS-2 | Create a Journey with "Use an existing folder" holding one of the five files with text of the Navigator's own | The form shows "Will add" with four files and "Already there, kept" with the one; after creating, only those four were made | The Navigator's file is byte for byte as it was | Any existing file changed, in content or in date |
| TS-3 | Make the Core refuse the registration (give the new Journey the id of one that already exists in the tree), then read the dialog | The dialog says Mirror's reason and that nothing was created; the folder the attempt made is not on the disk afterwards | Mirror's reason is shown and the folder is gone | The folder or any of its files is left behind, or the reason is missing |
| TS-3 | Create a Journey under a parent whose branch is closed in the tree | After the dialog closes the new Journey is selected, the branch above it is open and the tree shows it | The Journey is on screen and is the one open | The focus stays on the Journey that was open, or the new one is out of sight |
| US-2 | Open the new Journey's Agentic Field | `project/`, `process/` and `product/` with their five files, each readable in the viewer; the project readme carries the name and the description | All five open | A folder or a file is missing from the field |
| Aggregate | Compare the test folder and the Navigator's real Journeys' folders before and after | No real Journey's folder was created, moved or changed | Unchanged | Any change outside the test folder |

## Validation Evidence

Each story records its own evidence in its file. The aggregate counts, taken on 2026-11-29 in a clean
environment:

| Suite | Baseline before any change | After the five stories | New |
|-------|----------------------------|------------------------|-----|
| Vitest | 401 files, 3358 passed, 4 skipped | 403 files, 3385 passed, 4 skipped | 27 |
| Cargo | 598 passed, 12 ignored | 624 passed, 12 ignored | 26 |
| Command census | 132 | 134 | 2 (`create_journey_ground`, `preview_journey_ground`) |

`tsc` is clean, `roadmap:check` reads READY, and no compiler warning was added. The Git measurement of
TS-2 is in its story file. The dev run's observations are completed here after the Navigator's run;
nothing in the Navigator table above has been observed yet.

### Findings of the Navigator's first run (2026-11-30) and what changed

| Finding | Cause | Change |
|---------|-------|--------|
| The Folder field of the form showed its two choices stretched across the dialog, with their words pushed out of it | The dialog gives every input the full width and a padding, and that reached the two radio buttons | A rule that keeps a radio button the size of one, and a test that fails without it |
| With an existing folder, the form mixed what exists and what will be made in five lines | One list of sentences that repeated the path and said "nothing will change" beside files that would be added | Two lines: "Will add" and "Already there, kept"; no repeated path and no source line for a chosen folder |
| A Journey the Core refused left its folder and five files behind | The first design kept the folder and remembered it for a second attempt | Prepare the empty folder, ask the Core, then fill or give back (TS-3) |
| A child Journey created as a root, in a folder under the default root, in one attempt | Not found. The disk and the Core show a first attempt that made the folder under its parent and a second that registered a root; the dialog's words at the first are unknown | Open; asked of the Navigator. With the new order a first attempt that fails leaves nothing |
| The Core's refusal was shown as "Mirror did create the Journey, and its folder was filled in", and the folder was filled | The check asked only whether a Journey with that id existed, and an older one did | The check asks for the id and the folder made for it |
| The two folder choices looked bigger and paler than the labels around them | No size or colour of their own, and the light themes put them in the muted grey | The text colour at 0.82rem, as the checkbox rows of Settings |
| A Journey that was just created was not opened | The create path never selected it | It is selected, its branches are opened and the tree scrolls to it |

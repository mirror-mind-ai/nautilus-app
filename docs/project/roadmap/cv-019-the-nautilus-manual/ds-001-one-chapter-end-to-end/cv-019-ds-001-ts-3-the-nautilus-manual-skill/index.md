[< DS-001](../index.md)

# CV-019.DS-001.TS-3 - The `nautilus-manual` Skill

**Status:** ✅ Done. Built on the branch (`25290d51`), in `main` by the merge `495c5300` (2026-12-20).
**Type:** Technical Story

---

## Technical Story

In order to route a question about the product to the right page without weighing on any turn,
As a Pi skill shipped with the app,
I want a description that says when it applies and a body that is an index,
So that the agent reads a chapter only when a question asks for it.

## Outcome

`SKILL.md`, name `nautilus-manual`: a description naming the questions it answers (installing, updating, where things live,
how the app behaves, what to do when it fails) and a body that lists the pages with paths relative to the skill's own
folder, tells the agent to answer from them, to name the page, and to say when the manual does not cover a question.

## Acceptance Behavior

```text
Given SKILL.md
When it is read by the test
Then the name is nautilus-manual, the description states what it does and when, and every path of the body exists in the staged resource

Given a turn built for a Journey
When Pi lists its skills
Then nautilus-manual is the only one
```

## Scope

- The text of the skill, in English; the agent answers in the Journey's language.
- The relative-path assumption is checked against Pi before the text is written; if Pi does not resolve a skill's relative
  references, this story stops and the Navigator is asked.

## Out Of Scope

- A line in `mirror-context.mjs` (rejected: it would weigh on every turn).

## Validation

The automated tests, and the Navigator's route of US-1.

## What Was Built (2026-12-19)

Built together with US-2 on the branch `cv-019-the-nautilus-manual`: the red tests in `48ef9404` (9 of 10 red; the skill's
name test passed on the minimal `SKILL.md` of TS-2), the text in `25290d51`.

- `docs/manual/guide/install-and-update.md` answers Q1 to Q5, opens with `covers:` (front matter naming nine files) and links
  the builders' documents by full GitHub address. Its sources were read again on 2026-12-19: `README.md`, `get.ps1`,
  `config/linux-compatibility.json`, the Linux and macOS arm64 release guides, the alpha.37 release note, CR295, CR298, CR318,
  `UpdateRestartNote.tsx`, `InstallationIncomplete.tsx`, and the live macOS install page of `mirrormind.sh` for the
  Gatekeeper steps.
- `docs/manual/index.md` keeps the manual's four sections, with only this chapter written; the README links it.
- `docs/manual/_skill/SKILL.md` is the real skill: a description that routes questions about the app itself, and a body
  that asks the agent to read the page, name it, and say when the manual does not cover a question, then indexes the chapter.
- `guide/` is declared in `tauri.conf.json`; the cargo build laid `nautilus-manual/guide/install-and-update.md` beside the
  executable.

**Tests that hold the chapter to its sources**: the Linux floor from `config/linux-compatibility.json`, the PowerShell line from
the README, the Windows address from `get.ps1`, the three other download addresses, the update sentence from
`UpdateRestartNote.tsx` and the title of `InstallationIncomplete.tsx`, word for word. The skill must index every shipped page.

**Run**, in a clean environment with a scratch `HOME`: the whole frontend suite, 4152 passed, 13 skipped, 0 failed. The whole
Rust suite: 714 passed, 3 failed, all in `voice_transcription`, which pass alone, 17 of 17; the set that fails under load
changes from run to run, as in TS-1 and TS-2.

**What this does not show.** No dev app was opened, and no agent has read the chapter. One fact of the chapter has no source in
the repository: "open the DMG and drag Nautilus to Applications", which is how a Tauri DMG is laid out but was not read here.

## A Defect Found in the Dev Build (2026-12-20)

The first run of US-1 failed: the agent answered from memory, and asked to list its skills it named 26 (`librarian`, `mm-*`) and not
`nautilus-manual`. Pi's own loader said why: the description held ": " (`... Journey's work: how to install ...`), a nested mapping in
YAML, so Pi refused the file ("Nested mappings are not allowed in compact mappings"). The tests had read the front matter with a regular
expression, which cannot see that. A test now says no unquoted value holds a colon or a comment (red first), and the description was
reworded (`6b489d52` on the branch).

**Seen, outside the app, with the dev app's own Pi 1.4.0 in RPC mode and a scratch agent folder:** Pi's `loadSkillsFromDir` loads
`nautilus-manual` with no diagnostic, and `get_commands` lists `skill:nautilus-manual` when only the manual's `extension.mjs` is passed.
That shows the channel (extension, `resources_discover`, skill path) works in Pi 1.4.0. It does not show that a model, in a turn of the
app, reads the skill: the second run of US-1 does.

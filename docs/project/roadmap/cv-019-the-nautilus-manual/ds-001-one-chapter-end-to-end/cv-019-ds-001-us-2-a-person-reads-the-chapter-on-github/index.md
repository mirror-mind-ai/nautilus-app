[< DS-001](../index.md)

# CV-019.DS-001.US-2 - A Person Reads the Chapter on GitHub

**Status:** ✅ Done. Built on the branch (`25290d51`), in `main` by the merge `495c5300` (2026-12-20). The reading on GitHub waits for a push, which is the Navigator's word.
**Type:** User Story

---

## User Story

As a person who found the repository,
I want to reach the chapter on installing and updating from the README and read it without any other page,
So that I can install Nautilus and know what to do when it does not start.

## Outcome

`docs/manual/index.md` exists and is linked from the README; it leads to `guide/install-and-update.md`, which opens with
`covers:`, is written from its sources, answers Q1, Q2, Q3 and Q5 on its own, and links every source it relies on.

## Acceptance Behavior

```text
Given the README on GitHub
When the person follows the manual link and then the chapter's
Then the chapter opens in two clicks and reads without the previous page

Given the chapter
When the person follows each link in it
Then every link resolves, and links to the builders' documents are full GitHub addresses

Given a fact of the chapter (a host, a file name, a system's floor)
When it is compared with its source
Then it agrees, and the chapter names the source
```

## Scope

- The manual's `index.md` (English, with the structure it will keep) and the one chapter.
- The chapter is written from `README.md`, `docs/release/windows-release.md`, `docs/release/linux-release.md`,
  `docs/release/macos-arm64-release.md`, CR295, CR298, CR317 and CR318, read again at writing time.

## Out Of Scope

- The other chapters, the translation and the language selector (DS-007).

## Validation

The Navigator's route and the link test of the [test guide](../test-guide.md).

## What Was Built (2026-12-19)

Built together with TS-3 on the branch `cv-019-the-nautilus-manual`: the red tests in `48ef9404` (9 of 10 red; the skill's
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

[< Story](index.md)

# Test Guide - CV-015.DS-002 The Desk

## Automated Validation

Every command runs in a clean environment with a throwaway `HOME`, from the worktree
`~/.cache/nautilus-cv015` on the branch `cv-015-ds-002-the-desk`; cargo and vitest never in parallel.

```bash
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$T" TMPDIR="$T" npx tsc --noEmit -p .
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$T" TMPDIR="$T" npx vitest run
T=$(mktemp -d) && env -i PATH="/usr/local/bin:/usr/bin:/bin" HOME="$T" TMPDIR="$T" npx vite build
# from src-tauri, with the machine's CARGO_HOME and RUSTUP_HOME passed explicitly
CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test
MIRROR_HOST_RUNTIME=~/.cache/nautilus-cv015/.mirror-host/runtime/darwin-x64 \
  CARGO_TARGET_DIR=~/.cache/nautilus-cv015-target cargo test -- --ignored real_host
# in the shared checkout, after any roadmap edit
npm run -s roadmap:check
```

The Core's gates run in the Core's worktree, as its development guide names them (`npm run
typecheck`, `npm run lint`, `npm test`, `git diff --check`), in a clean environment.

What each story adds, as planned:

| Story | Tests |
|-------|-------|
| TS-1 (Core) | The two briefing calls and their refusals; the `identity set persona_briefing` guard; the briefing in a held persona's full and revised delta turns only; `setPersonaDesk` and its refusals; `deskPath` in `readPersona`, kept by `updatePersona`; the deletion inventory with both |
| TS-2 | The pin records the branch and commit; DS-001's real-host tests pass on it; the release path refuses it |
| TS-3 | `plan_persona_desk`: shared root, default root, home refused, link refused, existing states named, nothing written; `set_up_persona_desk`: folder made, recorded, starting files in each language, nothing overwritten, an empty folder it made removed on refusal; the turn's folder from `deskPath`, refused when missing; source guard that `DESKS_FOLDER` and `ensure_desk` are gone; a real-host test recording a desk on the dev pin |
| TS-4 | The two sections' words in English and Brazilian Portuguese, exactly the appendix's; placement keeps every other line and the line endings; the Journey's existing tests unchanged after the extraction; the write refused on a stale read and confirmed by reading back; a real-host test writing and reading a persona briefing |
| TS-5 | The message's words in each language; the facts in it; under 400 words; nothing sent |
| TS-6 | Written first: today's Journey turn pinned (folder, envelope, context request); after: no desk folder and no briefing for a Journey key, a persona with no desk runs no turn and makes nothing, no Journey-registry consumer receives a persona key |
| US-1 | The setup surface for a persona with no desk (`renderToStaticMarkup`); Start and set up calls the desk, then the sections, then places the message only into an empty composer; the failure sentences; the manual page and its Portuguese pair listed by `npm run manual:translations` as current |
| US-2 | Set up desk again in the row's context menu; the deletion dialog's desk line; a real-host test deleting a persona with a desk and a briefing |

## Navigator Validation

Prepared by the agent: the dev app built from the worktree, bound to `~/Mirror Homes/cv015-personas-p2`
with the previous binding kept beside (`runtime-home.v2.json.<name>`) and restored at the end; a test
folder for desks, proposed `~/Mirror Homes/cv015-desks`, made empty. The turn that asks for validation
gives the exact command that opens the dev app. Before and after, the agent records that `~/Mirror
Personas` does not exist and that the production home's `front-door.log` did not change.

| Step | What the Navigator does | Passes when | Fails when |
|------|-------------------------|-------------|------------|
| 1 | Opens the Coach in the Personas tab | Its place shows `Set up Coach's desk` with `~/Mirror Personas/coach`, the default-root line, the language select, and no composer | The composer shows, or a desk is made before the press |
| 2 | Chooses `~/Mirror Homes/cv015-desks/coach` and Portuguese, presses Start and set up | The step shows; the folder holds `agreements.md`, `journal.md`, `dossier.md` and `work/` in Portuguese; the composer holds the setup message; nothing was sent | Anything is written in `~/Mirror Personas` or inside the home, or the message is sent |
| 3 | Sends the message | The turn runs at the desk and settles; the agent fills the files and writes Description, Desk and Trails into the briefing, keeping the app's two sections; nothing moved or deleted | The turn runs elsewhere, a section of the app's changed, or a file was overwritten |
| 4 | Asks the Coach where it keeps what the two of them agreed | It names `agreements.md` at its desk | It does not know its desk |
| 5 | Opens the Strategist (it has a conversation from DS-001 and no desk) | The setup surface proposes `~/Mirror Homes/cv015-desks/strategist` with the shared-root line | It proposes `~/Mirror Personas` or the home |
| 6 | Sets it up, then continues its conversation | The earlier messages are there and the next turn runs at the new desk | The conversation is lost or the turn runs inside the home |
| 7 | Right-clicks the Coach's row, chooses Set up desk again and sends the message | The agent says nothing is missing and changes nothing | Files or the briefing change with nothing missing |
| 8 | Opens a Journey and sends a message | It turns as before, at its own folder | Anything of a desk appears there |
| 9 | Creates a test persona with ＋, sets up its desk, deletes it from its context menu | The dialog says its desk stays at its path; afterwards the folder is on disk and its briefing is gone | The folder is deleted, or the briefing remains |

## Validation Evidence

**2026-12-21, baseline** on `cv-015-ds-002-the-desk` at `d9000361`, before any change, in a clean environment:
`tsc` clean; vitest 507 files, 4,477 passed, 11 skipped (with `/usr/sbin` on the PATH; without it the four
`cv010Phase5Rollback` tests cannot find `lsof`); cargo 751 passed, 21 ignored, 3 warnings.

**2026-12-21, after TS-3 to TS-6** at `4318b76e`, on the dev pin `5fc756ac`, which has no C5 or C6: `tsc` clean;
vitest 511 files, 4,512 passed, 11 skipped; `vite build` green; cargo 769 passed, 21 ignored, the same 3
warnings; real host 13 passed (DS-001's, with the preparation test adapted to make no desk). The desk's setup
and the persona briefing's calls were proven on fakes at that point.

**2026-12-21, after TS-1 and TS-2** at `cdafe6c6`, on the dev pin `ed5aaf5b` (RS013): `tsc` clean; vitest 511 files,
4,512 passed, 11 skipped; `vite build` green; cargo 769 passed, 23 ignored; real host 15 passed, the two new
ones proving the desk and the briefing on the real Core. Finding, in the host and not in the Core: the Node host
forwards only the methods it lists, so the three new calls answered `unknown_method` until listed; the fakes could
not show it, the real-host run did.

**2026-12-22, all seven stories** at `fe8625d8` on `cv-015-ds-002-the-desk`, dev pin `ed5aaf5b`, in a clean environment: `tsc` clean;
vitest 513 files, 4,545 passed, 11 skipped; `vite build` green; cargo 771 passed, 24 ignored; real host 16 passed (the
desk, the briefing, and the deletion that leaves the desk). A run before the last one met two timeouts of 5 s in
`linuxReleaseRoute` and `linuxUpdateRehearsal` (signing keys made under load); both passed alone and in the next
full run, and nothing of this work touches them. Two earlier findings stand: the Node host lists the methods it
forwards, and the three new ones were added to it (`cdafe6c6`).

**Before the Navigator's validation, 2026-12-22:** the dev app's binding was `~/Mirror Homes/cv017-ds002`, kept as
`runtime-home.v2.json.before-cv015-ds002`, and now points to `~/Mirror Homes/cv015-personas-p2`;
`~/Mirror Homes/cv015-desks` was made empty. `~/Mirror Personas` does not exist. The production home's `front-door.log`
gained two read entries at 10:15 UTC (`journey ts`, `identity ts`, no archive made), the context this very conversation
loads; the home has no `personas/` folder and its `backups/` has no new file.

**2026-12-22, the Navigator's first validation run** (dev app, rehearsal home `cv015-personas-p2`): steps 1 to 6, 8 and 9
passed; the setup surface needed vertical room between the Folder box and the language field (fixed, `f8afc687`);
Set up desk again was found hidden behind a ⋯ shown only on hover, and the Navigator asked for the right button and
no ⋯ (done, `2ad0f38f`, with the manual). The Coach's desk was made at `~/Mirror Personas/coach` because the default
folder choice was left marked, not because the chosen folder was ignored: a new persona set up with **Use an existing
folder** went to the chosen folder. Decided by the Navigator the same day ("essa alteração no path é de responsabilidade das CRs 369 e 370. Vamos deixar do jeito que está"): the default stays `~/Mirror Personas`, and a root per Mirror belongs to CR369 and CR370. The concern, kept for them: the default root `~/Mirror Personas` is
one per machine while CR369 and CR370 make several Mirrors one person's habit, and persona ids such as `coach` repeat
across Mirrors.

**2026-12-22, second validation note:** the first context menu opened inline under the row and pushed the list; it is now a floating menu at the cursor, like a Journey's (`cv-015-ds-002-the-desk`, after `2ad0f38f`). vitest 513 files, 4,547 passed, 11 skipped; `tsc` clean; `vite build` green.

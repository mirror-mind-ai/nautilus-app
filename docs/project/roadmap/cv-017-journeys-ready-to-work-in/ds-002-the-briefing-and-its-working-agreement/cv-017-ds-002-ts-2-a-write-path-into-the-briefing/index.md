[< Parent](../index.md)

# CV-017.DS-002.TS-2 - A Write Path Into the Briefing

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 (validation accepted; debt review deferred, five items).

Built on 2026-11-30 (`ba13c046` on `cv-017-journeys-ready-to-work-in`); waits for the Navigator's
validation of the Delivery Story.
**Type:** Technical Story

---

## Technical Story

In order that a new Journey's briefing receive the app's sections, and that the agent can write its own,
As the Rust shell and the runtime,
I want a write through the embedded Core's `mirror identity set`, and that command first on the agent's PATH,
So that the app and the agent write the same briefing with the same Core, on any machine, with no Core change.

## Outcome

- **The native command** `write_journey_briefing` (`src-tauri/src/journey_briefing.rs`) takes the
  Journey's id, the content and the `updatedAt` it was composed from. It reads the briefing through the
  host and refuses when `updatedAt` differs, sends nothing when the text is already there, runs
  `node <runtime>/node_modules/mirror-mind/bin/mirror.js identity set journey <id>` with the content on
  standard input, an emptied environment holding only `MIRROR_HOME`, `MIRROR_USER`, `DB_PATH` and a
  configuration folder that does not exist, and a 60 s bound, then reads the briefing back and answers
  only when Mirror holds the text it wrote. It is async: the command guard is taken for the two reads
  only, never while Mirror writes. The census of native commands goes from 135 to 136.
- **The create path** (`src/domain/journeyGround.ts`) gains a fourth step after settle: read the
  briefing, compose with TS-1, write. The tree says it is writing and, briefly, that it did. A failure
  leaves the Journey created and says the working agreement was not written, and why.
- **The launchers** `mirror-host/bin/mirror` (POSIX, also reached from Git Bash on Windows) and
  `mirror-host/bin/mirror.cmd` (cmd and PowerShell) run the runtime's Node on the Core's `mirror.js`,
  both found beside themselves. `scripts/mirror_host_pin.mjs` lays them out in the runtime's `bin/`,
  records their hashes in the receipt, checks them, and carries `bin` into the bundle. The runtime channel
  puts that folder first on the agent's PATH when the runtime carries a runnable launcher.

## Findings

- **`identity set journey <id>` creates a Journey for an id Mirror does not know** (run on a throwaway
  copy on 2026-11-30: `✓ journey/no-such-journey created`). The app reads first, so its write cannot do
  it; an agent that mistypes the slug would make a Journey with no metadata. Not changed here: a Core
  change needs its own authorization.
- **Each write copies the whole database first**: 3.31 s, 1.89 s and 2.05 s on a copy of a 120 MB home.
- **A runtime laid out before this change reports STALE** (`mirror_host_pin.mjs check`), as after a
  change to `host.mjs`: a release from a branch holding this story rematerializes first.
- The CV-017 worktree now has its own `.mirror-host` (materialized on 2026-11-30), no longer a link to
  the shared checkout's, so the shared runtime was not changed.

## Validation

- `src/tests/cv017Ds002Ts2Launcher.test.mjs`, 7 tests: both launchers' text, their layout and receipt,
  a refused edited or missing launcher, the bundle, a run through the PATH and a folder with spaces,
  and the `node.exe` route of a Windows runtime reached from Git Bash.
- `src/tests/cv017Ds002Ts2WriteTheAgreement.test.ts`, 9 tests: the composition from a fresh read, no
  write when nothing changes, the wiring, and the create path's fourth step with its failures.
- Rust, in `journey_briefing.rs`, `runtime_channel.rs` and `mirror_host_bridge.rs`: the command line and
  its environment, the stale and unknown Journey refused before any run, the empty text, the read-back,
  the guard free while Mirror writes, standard input passed exactly, Mirror's own last words on a
  refusal, the bound, the launcher folder first on the PATH, and the census.
- `real_host_writes_a_briefing_through_the_embedded_mirror_command` (ignored; run with
  `MIRROR_HOST_RUNTIME`, as CI does on macOS): through the real Core 0.44.2 a stale write is refused, the
  write is kept exactly, the pre-write backup exists, and the launcher answers `0.44.2` and the same
  briefing for the same home. Passed on 2026-11-30.

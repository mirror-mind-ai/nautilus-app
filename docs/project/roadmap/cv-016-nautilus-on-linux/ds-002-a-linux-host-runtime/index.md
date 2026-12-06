[< CV-016](../index.md)

# CV-016.DS-002 - A Linux Host Runtime

**Status:** ✅ Done. Closed on 2026-12-06 with the Navigator's word ("Feche a US-2 e a DS-002"), after the validation of CR333 and CR334. Selected by the Navigator on 2026-12-05; the [plan](plan.md) was approved the same day, with patches pasted on the VM and no push. Refinement stream [RS029](../../../refinement/rs029-nautilus-on-linux/index.md), one CR per story (CR328 to CR334). All its stories are done; the code is on the branch, not merged into `main` and not pushed.

## Outcome

The Mirror host runtime exists for Linux: the pin names `linux-x64` with the official Node, the host lays out and verifies its runtime, the lockfile filter keeps only what glibc can run, and the Rust shell names the platform. On the bench the first-run screen makes a home, the main screen opens, and a turn is sent. This is the first of the two stories that carry the bar of basic use (DS-003 is the other; self update is DS-004 and DS-005).

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-016.DS-002.TS-1](cv-016-ds-002-ts-1-the-pin-names-linux-x64/index.md) | The Pin Names linux-x64 | Technical Story | `scripts/mirror_host_pin.mjs` lists `linux-x64` among its platforms, `mirror-host/pin.json` pins `node-v24.22.2-linux-x64.tar.gz` with its sha256, `validatePin` accepts the result, and `bundleConfig("linux-x64")` returns the path of a staged Linux bundle | ✅ Done |
| [CV-016.DS-002.TS-2](cv-016-ds-002-ts-2-materialize-and-stage-work-on-the-bench/index.md) | Materialize and Stage Work on the Bench | Technical Story | `node scripts/mirror_host_pin.mjs materialize` on the bench downloads the pinned Node, checks its hash, lays out `.mirror-host/runtime/linux-x64` and reports Node 24.22.2; `check` and `stage` accept the result | ✅ Done |
| [CV-016.DS-002.TS-3](cv-016-ds-002-ts-3-the-lockfile-filter-reads-libc/index.md) | The Lockfile Filter Reads libc | Technical Story | `readLockfile` in `mirror-host/pi-install.mjs` drops an optional package whose `libc` does not include `glibc`; packages with no `libc`, on any platform, are kept as before | ✅ Done |
| [CV-016.DS-002.TS-4](cv-016-ds-002-ts-4-the-shell-names-the-platform/index.md) | The Shell Names the Platform | Technical Story | A pure function maps an operating system and an architecture to the runtime's platform name, `platform::runtime_platform` calls it with the machine's own, and Linux on x86_64 is `linux-x64` | ✅ Done |
| [CV-016.DS-002.US-1](cv-016-ds-002-us-1-create-my-mirror-on-the-bench/index.md) | Create My Mirror on the Bench | User Story | On the bench, `Create my Mirror` makes a home, and the app opens on its main screen | ✅ Done |
| [CV-016.DS-002.US-2](cv-016-ds-002-us-2-connect-a-provider-and-send-a-turn/index.md) | Connect a Provider and Send a Turn | User Story | Pi installs through the host, a provider connects with the Navigator's own credential, a turn is sent in a Journey, and its answer is read in the conversation | ✅ Done |

## Order

TS-1, TS-2, TS-3 and TS-4 in that order, then US-1 and US-2. TS-2 needs TS-1; TS-3 does not depend on them; US-1 needs TS-1 to TS-4; US-2 needs US-1. The reasons are in the plan.

## Done Condition

Every story is done, the bench shows the app creating a Mirror and answering a turn, and every failure met on the way is recorded with its owner. The artifact, the window close and the updater are other stories.

## Reading of the Bench (2026-12-06)

**What the bench showed.** On Linux Mint Xfce (WebKitGTK 2.52.6, x86_64), the dev app from source made a Mirror, installed Pi, connected Claude Code with the Navigator's own sign-in, opened the main screen, created a Journey, sent a turn and showed the answer; the four themes read "normal" on his word. The runtime comes from the official glibc Node (checked by sha256), the lockfile filter installs only the glibc Claude Code package (278 MB; the musl one, 272 MB, no longer installs, proven after a re-materialized runtime), and the Rust shell names `linux-x64` (`cargo test` 676 passed, 1 failed, which is DS-003's).

**What the bench found, and where each finding lives.**

| Finding | Owner |
|---|---|
| The provider dropdown read as near-white text on a light box: WebKitGTK paints a closed select with the system theme | Fixed in CR334 (test first); the other dark selects (Journey admin dialog, new Journey language card, documentation select) were not seen and are not touched |
| A stale runtime installed both libc packages: the runtime copies `pi-install.mjs`, so a host change needs `materialize --replace`, and `check` says so | Written in the setup guide |
| `xdg-open` failed under `env -i`: the desktop's variables were dropped by the bench command, not by the app | Written in the setup guide |
| Closing the window leaves the process alive; the Navigator chose quit | DS-003 |
| `journey_deletion.rs:346` assumes `/Volumes` | DS-003 |
| The test suite's macOS assumptions (APFS clone) | DS-003 |
| Link opening by the app on a real session, file chooser, clipboard, image attachment and bold link click were not reported apart | DS-003 |
| The artifact (AppImage proposal), FUSE, the bundle and the updater | DS-004 and DS-005 |

**What stays open.** The Navigator's "normal" for the main screen, the turn and the themes carries no per-item detail. The Node hash was checked against the downloaded bytes, not by PGP. The branch `cv-016-nautilus-on-linux` is not merged into `main` and not pushed; both are separate words.

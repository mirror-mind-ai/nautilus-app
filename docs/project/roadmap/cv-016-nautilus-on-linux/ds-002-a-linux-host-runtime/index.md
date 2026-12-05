[< CV-016](../index.md)

# CV-016.DS-002 - A Linux Host Runtime

**Status:** 🔵 In progress. Selected by the Navigator on 2026-12-05; the [plan](plan.md) was approved the same day, with patches pasted on the VM and no push. Refinement stream [RS029](../../../refinement/rs029-nautilus-on-linux/index.md), one CR per story (CR328 to CR333). TS-1 and TS-2 are done and TS-3 is in progress.

## Outcome

The Mirror host runtime exists for Linux: the pin names `linux-x64` with the official Node, the host lays out and verifies its runtime, the lockfile filter keeps only what glibc can run, and the Rust shell names the platform. On the bench the first-run screen makes a home, the main screen opens, and a turn is sent. This is the first of the two stories that carry the bar of basic use (DS-003 is the other; self update is DS-004 and DS-005).

## Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-016.DS-002.TS-1](cv-016-ds-002-ts-1-the-pin-names-linux-x64/index.md) | The Pin Names linux-x64 | Technical Story | `scripts/mirror_host_pin.mjs` lists `linux-x64` among its platforms, `mirror-host/pin.json` pins `node-v24.22.2-linux-x64.tar.gz` with its sha256, `validatePin` accepts the result, and `bundleConfig("linux-x64")` returns the path of a staged Linux bundle | ✅ Done |
| [CV-016.DS-002.TS-2](cv-016-ds-002-ts-2-materialize-and-stage-work-on-the-bench/index.md) | Materialize and Stage Work on the Bench | Technical Story | `node scripts/mirror_host_pin.mjs materialize` on the bench downloads the pinned Node, checks its hash, lays out `.mirror-host/runtime/linux-x64` and reports Node 24.22.2; `check` and `stage` accept the result | ✅ Done |
| [CV-016.DS-002.TS-3](cv-016-ds-002-ts-3-the-lockfile-filter-reads-libc/index.md) | The Lockfile Filter Reads libc | Technical Story | `readLockfile` in `mirror-host/pi-install.mjs` drops an optional package whose `libc` does not include `glibc`; packages with no `libc`, on any platform, are kept as before | 🔵 In progress |
| [CV-016.DS-002.TS-4](cv-016-ds-002-ts-4-the-shell-names-the-platform/index.md) | The Shell Names the Platform | Technical Story | A pure function maps an operating system and an architecture to the runtime's platform name, `platform::runtime_platform` calls it with the machine's own, and Linux on x86_64 is `linux-x64` | 🟡 Candidate |
| [CV-016.DS-002.US-1](cv-016-ds-002-us-1-create-my-mirror-on-the-bench/index.md) | Create My Mirror on the Bench | User Story | On the bench, `Create my Mirror` makes a home, and the app opens on its main screen | 🟡 Candidate |
| [CV-016.DS-002.US-2](cv-016-ds-002-us-2-connect-a-provider-and-send-a-turn/index.md) | Connect a Provider and Send a Turn | User Story | Pi installs through the host, a provider connects with the Navigator's own credential, a turn is sent in a Journey, and its answer is read in the conversation | 🟡 Candidate |

## Order

TS-1, TS-2, TS-3 and TS-4 in that order, then US-1 and US-2. TS-2 needs TS-1; TS-3 does not depend on them; US-1 needs TS-1 to TS-4; US-2 needs US-1. The reasons are in the plan.

## Done Condition

Every story is done, the bench shows the app creating a Mirror and answering a turn, and every failure met on the way is recorded with its owner. The artifact, the window close and the updater are other stories.

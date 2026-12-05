[< Story](index.md)

# Plan - CV-016.DS-001 The Bench and a Dev Run

**Status:** approved by the Navigator on 2026-11-29, with the decisions below as they were taken.
CV-016 is still a candidate: this approval starts DS-001 as a measurement and selects no capability.

## Pull

DS-001 is pulled first because it measures the rest: DS-002 to DS-007 are sized from what it finds,
and nothing else in CV-016 can be planned honestly before it runs. It is the only story that needs no
change to the source.

## Prepare

**What the bench is.** One Mint 22.3 Xfce guest in UTM on the Navigator's Intel Mac, installed,
with copy and paste working. Its facts are in [CV-016](../index.md).

**Who does what.** The agent has no access to the VM. The Navigator is the hands there: each step
below is a block of commands the agent writes, the Navigator runs in the guest terminal and pastes the
output back, and the agent records it. UTM's clipboard works in both directions.

**How the source reaches the VM.** The repository is public on GitHub, so the guest clones it over
HTTPS with no credential. That gets `main` as pushed, which lacks only the two local documentation
commits of this Journey (roadmap and canvas) and nothing the build reads. The Linux section of the
setup guide is written on the Mac; it reaches the guest by the Navigator pasting it, so no push is
needed for this story.

**Numbers read on 2026-11-28, so the plan does not guess.**

| Measure | Value |
|---------|-------|
| The Mac's free disk | 53 GiB of 466 |
| The Linux VM on the Mac | 9.7 GB |
| The guest's virtual disk and memory | 20 GB, 4096 MB, 2 CPUs |
| `src-tauri/target/debug` on the Mac, after development builds | 3.9 GB |
| The Rust toolchain, the WebKitGTK development files and `node_modules` | about 2 GB more, estimated |

**Risks.**

- **The guest disk is the tight resource.** The guest holds about 10 of 20 GB already; a debug build,
  the toolchain and the packages would take most of what is left. A full disk in the middle of
  TS-3 would look like a Linux failure and be none. See Decision 1.
- **4 GB and 2 CPUs make a first Rust build slow**, perhaps very slow, and the linker may run out of
  memory. A slow build is a measurement, an out-of-memory kill is a reason to give the guest more.
- **The dev run may stop at the host.** The pin knows no `linux-x64`, so the materialized host runtime
  may not exist for Linux. That is a finding for DS-002, not a failure of this story.
- **The clean clone must be taken before any tool is installed**, or TS-2 proves nothing.
- **Nothing here touches a production Mirror.** The guest has none; a home is made for the test and
  the run starts from a clean environment, as the machine policy requires.

## Decisions

Taken by the Navigator, as they happened (2026-11-28 and 2026-11-29):

1. **Disk and memory before the clone.** The VM has a 30 GB disk and 6 GB of memory in UTM. The partition
   grew with `growpart` on 2026-11-28, before any clone existed, so the clone does not restore that step.
   The clone was taken on 2026-11-29, and the filesystem grew after it, with `resize2fs`, online, to 29.5 GiB.
   The order differs from the first proposal, which put the clone after the filesystem growth.
2. **The clone.** `Linux 2`, made in UTM with the VM stopped. It was not booted after the copy. It is the
   restore point for the filesystem change, and then the clean base of TS-2, kept untouched.
3. **How the guide reaches the guest.** Pasted from the Mac, with no push. The two local documentation
   commits stay local.
4. **The two VMs.** `Linux` is the bench, for TS-1, the dev run and the frontend checks. `Linux 2` stays
   untouched as the clean base of TS-2. The two are never running at the same time: each may use 6 GB of
   memory, and both carry the same machine name.

## Scope

- TS-1: the five read-only facts of the bench, recorded.
- TS-2: the Linux section of `docs/development/environment-setup.md`, written on the Mac from the Tauri
  2 documentation, followed on the clean clone, corrected and followed again.
- TS-3: `npm run tauri:dev` from a clean environment on the bench, each stop recorded.
- TS-4: the suites and the engine checks, each result recorded.
- US-1: the Navigator's look at the window.
- US-2: the reading of what Linux costs.

## Non-Goals

- Any change to source, a script, a workflow, the pin, the tests or the Tauri configuration.
- A packaged build, an AppImage, a `.deb`, a signature, an updater route.
- A tag, a release, a push or a site page.
- A second guest, Wayland, ARM64, another distribution.
- Selecting CV-016, opening RS029 or creating CRs: the Navigator's own word, after US-2.

## Implementation Approach

The work is measurement and documentation, so there is no code to test first. The discipline of
test first becomes **write the expectation before the run**: each story already holds its acceptance
behavior, and before each run the agent writes down what it expects (for TS-3, the predictions in that
story), then records what happened beside it. A prediction that fails is the useful result.

Order:

1. Decisions: taken, see above.
2. TS-1, on the live guest, read-only. Done on 2026-11-29.
3. TS-2 on the clone: the section is written on the Mac, pasted, followed literally; every correction
   goes into the guide; a second fresh clone needs none.
4. TS-3 on the machine TS-2 left ready: `npm run tauri:dev`, then a stop at the first failure or an
   open window. A first failure ends TS-3: it is recorded, not fixed.
5. TS-4 and US-1, on the same machine, if a window opened; only the suites, if not.
6. US-2, written by the agent from the records, read by the Navigator.

Each story is committed when it is recorded, in its own file, so the reading in US-2 cites sources.
A story's status changes to `🔵 In progress` when its run begins and to `✅ Done` only when the
Navigator says so, and the CV and DS tables follow in the same commit, as the roadmap check requires.

## Test Strategy

- **No automated test is added**, because no behavior of the app changes. A test appears when a
  finding becomes a CR in a later story.
- **Repository gates still run** where the Mac can run them: `npm run roadmap:check` after every edit
  of these documents, in a clean environment.
- **On the guest:** `npm ci`, a Rust check, `npm run tauri:dev` and `npm test`, each from a clean
  environment, with output kept in the story.
- **Manual:** the Navigator's look (US-1) and the reading (US-2).

## Validation Route

The Navigator validates in the order of the stories: the facts table (TS-1), the second clean run of
the guide (TS-2), the record of the dev run (TS-3), the list of failures (TS-4), their own look at the
window (US-1) and the reading (US-2). The test guide beside this plan has the commands and the pass and
fail conditions.

## Checkpoint

Round 1 of TS-2 ran on `Linux` itself, not on a clone (proposed 2026-12-03, the Navigator ran it there);
round 2 runs on a fresh clone of `Linux 2`. Everything else stands.

Approved by the Navigator on 2026-11-29. Implementation follows the order above: TS-2 is next, on a
clone of `Linux 2`.

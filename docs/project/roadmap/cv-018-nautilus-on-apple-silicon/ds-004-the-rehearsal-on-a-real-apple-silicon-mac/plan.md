[< Story](index.md)

# Delivery Story Plan - CV-018.DS-004

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** proposal, written 2026-12-04; not approved.

## Delivery Story

The Rehearsal on a Real Apple Silicon Mac

## Pull

Pulled on 2026-12-04, with the acceptance of DS-003. Until now every arm64 check was from outside or with fakes; this is the first time an arm64 app polls a lane, downloads an archive from the host, and replaces itself.

## Objective

Prove, on hardware, the one thing nothing else can: that an installed arm64 app updates itself to the next arm64 build through the lane and the archive the route publishes, and survives it.

## Child Work Packages

- CV-018.DS-004.TS-1
- CV-018.DS-004.TS-2
- CV-018.DS-004.TS-3
- CV-018.DS-004.US-1

## Prepare

**Read from the code on 2026-12-04 (not run).**

- The arm64 app polls an endpoint baked into the build (`tauri.nautilus-arm64-update.conf.json`), the production lane. A rehearsal must poll another one, so it needs a build of its own with another endpoint; the production route refuses a base URL other than the one derived from the application's endpoint (`assertBaseUrlAgreement`, `assertReleaseLine`), which is the guard that keeps a rehearsal from landing in production, and must stay.
- `webRootForBaseUrl` maps a base URL's path to a folder under the host's root, so `https://updates.mirrormind.sh/nautilus-rehearsal` is the folder `/var/www/mirror-desktop-updates/nautilus-rehearsal`, beside the production one and not inside it.
- The arm64 workflow dispatches only from the default branch; a workflow that fires on a push to a branch pattern has no such limit, as the first run of DS-002 showed.
- The Navigator's Mac is Intel and cannot build arm64 (the build mode refuses), so both versions are built on the runner.
- The app and the previously installed Intel one share an identifier, `ai.mirrormind.nautilus`, and so its app data and its single-instance lock. CR300's tester bundle had the same property.

**Risks.**

- **The tester's data.** The rehearsal app is the real product with the real identifier, so it reads and writes the same app data as an Intel Nautilus on that Mac. An update replaces the app bundle and not the data, but a bug could not be excluded. The procedure asks the tester to copy `~/Library/Application Support/ai.mirrormind.nautilus` first, to close the Intel app before opening the rehearsal one, and to keep the rehearsal app out of `/Applications` (for example in a folder on the Desktop) so it does not replace the installed Intel app.
- **A rehearsal that leaks.** The rehearsal build's endpoint is another folder, so a production app never polls it; the route refuses a rehearsal base URL for a production version and the reverse (tested in TS-1 and TS-3). The rehearsal versions (`0.4.0-rehearsal.N`) are lower than any alpha, so a production app that somehow polled would not be offered them.
- **Gatekeeper.** The app is ad hoc sealed and downloaded; the tester opens it from the context menu the first time, as with the earlier bundle. After an update the replaced app is the same unsealed-by-Apple app; whether macOS asks again is not known, and is a thing to record.
- **A real publication to the production host**, though to its own folder. It needs the Navigator's explicit word at the time, and the folder is removed afterward.
- **The first opening under Rosetta** (CR299) is not this story's subject, but the arm64 app's first opening time is worth a number beside it: the tester is asked for it.
- **A person's time.** The procedure is written to take about half an hour.

## Decisions to Confirm Before Implementation

1. **The rehearsal channel is `https://updates.mirrormind.sh/nautilus-rehearsal`**, folder `nautilus-rehearsal` beside the production one, with the lane `macos-arm64` inside it. Proposed: yes.
2. **The rehearsal build is made by a workflow that fires on a push to a branch named `rehearsal/<version>`** (`macos-arm64-rehearsal.yml`), taking the version from the branch name, `0.4.0-rehearsal.<n>`; the same updater key signs it. Proposed: yes.
3. **The route gets `--channel rehearsal`**: the rehearsal base URL, no GitHub release upload, no evidence commit or push (the evidence is written beside the work and copied into the record by hand), and it refuses to run on a version that is not a rehearsal version. Proposed: yes.
4. **The tester is Vinicius**, on his M3, following a written procedure (US-1), and sends back what the procedure asks. Proposed: yes; the Navigator relays it.
5. **The rehearsal folder is removed from the host after the report**, by the Navigator's command. Proposed: yes.

## Scope

- **TS-1:** the rehearsal update overlay, the preflight kind that reads it, the base URL and folder, and the tests that keep production and rehearsal apart.
- **TS-2:** the rehearsal workflow and the check of its descriptor (the ref in place of the tag).
- **TS-3:** `--channel rehearsal` in the route.
- **US-1:** the procedure for the tester, and the report.

Out of scope: a production arm64 release, the site, the voice component, notarization, and changing how the app updates.

## Order

TS-1, TS-2, TS-3, then US-1 (which needs the Navigator's word to push the rehearsal branches and to publish to the rehearsal folder).

## Done Condition

As in the [story](index.md).

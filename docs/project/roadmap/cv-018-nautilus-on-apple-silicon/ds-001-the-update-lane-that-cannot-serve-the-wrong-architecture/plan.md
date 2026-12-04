[< Story](index.md)

# Delivery Story Plan - CV-018.DS-001

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-04 ("plano aprovado"), with its four decisions as proposed. TS-1 was built on the branch before the pull, as the first slice ("Plano ok, pode começar").

## Delivery Story

The Update Lane That Cannot Serve the Wrong Architecture

## Pull

The Navigator pulled DS-001 on 2026-12-04 ("puxe a DS-001"). It comes first in CV-018 because no arm64 build may be published, or even rehearsed, until an arm64 app has a path of its own that no x64 archive can reach.

## Objective

An arm64 app polls a lane that holds only arm64 manifests, the release tooling can plan, stage and verify a lane per architecture, and refuses an archive whose executable is not of the lane's architecture. The x64 and Windows lanes stay byte for byte what they are.

## Child Work Packages

- CV-018.DS-001.TS-1
- CV-018.DS-001.TS-2
- CV-018.DS-001.TS-3
- CV-018.DS-001.US-1

## Prepare

**Read from the code on 2026-12-04 (not run).**

- The user channel's endpoint is `https://updates.mirrormind.sh/nautilus/{{target}}/{{current_version}}/latest.json`, in `src-tauri/tauri.nautilus-update.conf.json`; `{{target}}` resolves to `darwin`, so both architectures poll `darwin/<version>/latest.json`. That path serves a manifest naming the one x64 archive.
- `scripts/self_update_preflight.mjs` rejects any endpoint without `{{target}}` and `{{current_version}}`; `npm run alpha:channel:check` runs it against the user-channel config.
- `scripts/private_update_publish.mjs` builds one manifest and writes it to every lane in `defaultTargets` for every retained version; `scripts/release_deploy.mjs` plans, confirms, publishes and verifies the same lanes. The name of the archive, `Nautilus for Mirror_<version>.app.tar.gz`, carries no architecture, and neither does the download alias `nautilus-latest.dmg`.
- The updater plugin installs after a signature check; it does not check the architecture of the archive.

**Risks.**

- **The installed fleet is the risk.** Anything that touches `{{target}}`, the x64 manifest or the x64 artifact name reaches every Intel and Windows install. Each story ends with a test that the x64 plan and the Windows plan are unchanged, compared with what the code produced before the story.
- **The preflight is a guard.** TS-2 teaches it a second kind of endpoint; if it is loosened for the user channel too, the guard is gone. The test demands `{{target}}` of the user channel and the fixed lane of the arm64 configuration, and rejects the crossings.
- **A name that already exists.** `darwin-aarch64/` holds x64 manifests from earlier releases; the arm64 lane is `macos-arm64/`, written by no release so far, and a test says the two never meet.
- **The architecture of an archive is read from inside it.** TS-3's check unpacks the archive and reads the executable; the unpack runs only in a throwaway folder and never executes it. On the Intel dev machine it can read an arm64 Mach-O header with `lipo -archs`/`file`, which does not run it.
- **Nothing here is published.** No story writes to the host; staging is local.

## Decisions to Confirm Before Implementation

1. **The lane is `macos-arm64/{{current_version}}/latest.json`** under the channel's base URL. Proposed: yes (decision of 2026-12-04, see the story).
2. **The arm64 configuration is an overlay**, `src-tauri/tauri.nautilus-arm64-update.conf.json`, merged over the user-channel one at build time, so the pubkey stays one source. Proposed: yes.
3. **The architecture is a named value of the tooling** (`x64`, `arm64`), with the lane, the archive name and the executable architecture derived from it, so no script spells a lane by hand. Proposed: yes.
4. **The arm64 archive name carries the architecture**, `Nautilus for Mirror_<version>_arm64.app.tar.gz`; the x64 name does not change. Proposed: yes.

## Scope

- **TS-1** is built (`cf302804`): the x64 manifest is no longer written to `darwin-aarch64/`.
- **TS-2** adds the overlay and teaches the preflight the two kinds of endpoint, with the crossings rejected.
- **TS-3** adds the architecture to the plan, the staging and the verification of a publication, and the check of the archive's executable. The x64 default is the old behavior.
- **US-1** is the Navigator reading, from a dry run, the plan of each lane and seeing that they share nothing.

Out of scope: building an arm64 release bundle (DS-002), publishing it (DS-003), the download alias and the site, signing keys, the voice component, anything on the host.

## Order

TS-1, then TS-2 and TS-3 (independent of each other, TS-3 uses the lane name of TS-2), then US-1.

## Done Condition

The four work packages pass, the full suite passes in a clean environment on the branch, a test shows the x64 and Windows plans unchanged, and the Navigator, reading the dry-run plans, accepts that an arm64 app can reach only an arm64 manifest.

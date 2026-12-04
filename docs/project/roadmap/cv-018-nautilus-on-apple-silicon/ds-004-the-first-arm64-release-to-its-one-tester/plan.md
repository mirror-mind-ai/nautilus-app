[< Story](index.md)

# Delivery Story Plan - CV-018.DS-004

**Journey:** mirror-desktop
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-04 ("plano da DS-004 aprovado"), with its five decisions as proposed, after the Navigator dropped the rehearsal. The first version of this plan (a rehearsal channel, a rehearsal build and a rehearsal route) is withdrawn and nothing of it was built.

## Delivery Story

The First arm64 Release, to Its One Tester

## Pull

Pulled on 2026-12-04, with the acceptance of DS-003.

## Objective

Put the arm64 build in the hands of the one person who can run it, through the real route, and prove its self-update on the next release, without any second install for him and without anyone else seeing it.

## Child Work Packages

- CV-018.DS-004.TS-1
- CV-018.DS-004.US-1
- CV-018.DS-004.US-2

## Prepare

**Read from the code and the record on 2026-12-04 (not run).**

- Everything of CV-018 so far is on the branch `cv-018-nautilus-on-apple-silicon` and not on `main`. The arm64 workflow, the build mode and the route exist only from that branch, and a tag's workflow runs the file at the tag's commit, so **a release that carries arm64 must include CV-018's code**: the branch is merged into `main` (the Navigator's word, with the rule of merge, push and release as separate acts) and the release is cut from `origin/main`.
- The arm64 route runs after the x64 route has published the tag; the arm64 workflow then has a run for that revision (it fires on the tag).
- `prepare` of the route writes nothing to the host or to GitHub: it downloads the run's bundle, verifies it, signs locally and stages. It is the dress rehearsal that costs nothing, and it is the first time the real `gh`, the real signer and the real key meet the route.
- The arm64 manifest lane for version N is written at N's publication; an arm64 app on N polls `macos-arm64/N/latest.json`, which serves N until the next release writes N+1 into it (the retained-versions rule of DS-003 includes N because N's release carries an arm64 DMG). So the update proof needs a second release with the route.
- Whoever installs the arm64 DMG over an Intel Nautilus replaces it (same app name and identifier) and keeps the app data, as the arm64 test bundle of CR300 already did. The way back is the Intel DMG from the site, whose address and alias this capability does not touch.
- The arm64 download, `nautilus-latest-arm64.dmg`, is public at its URL but offered nowhere: the site's pages belong to another Journey and DS-005 is where they change.

**Risks.**

- **A bad arm64 update reaches only the tester.** The lane is arm64-only and the archive's executables are checked before signing. The exposure is the tester's app, and the way back is a reinstall of the Intel DMG, which keeps his data.
- **The first real use of the route's outside world.** `prepare` is run for real before `publish --yes`, and a failure there is a finding to fix on the branch; `publish --yes` is a release act and waits for the Navigator's word.
- **The proof comes late.** The update from N to N+1 cannot be seen until N+1 exists. Until then, what has been shown is the install, not the update. The record says so, and CV-018 does not close before US-2.
- **Gatekeeper.** The app is ad hoc sealed, not notarized. The tester knows the context-menu opening from the earlier bundle; whether macOS asks again after an update is not known, and is recorded.
- **The first opening on arm64 is native**, so CR299's cold start does not apply; the tester is asked how long the first opening took, as a number.
- **Someone else downloading the DMG.** It is not linked from anywhere. If the Navigator wants the URL unguessable, that is a change to its name, decided before the first publication.

## Decisions to Confirm Before Implementation

1. **No rehearsal**, as the Navigator said; the production channel is the bench, and the tester is the only arm64 user. Confirmed by the Navigator on 2026-12-04.
2. **The first arm64 release is the next release that includes CV-018**, which requires merging the CV-018 branch into `main` on the Navigator's word before that release is prepared. Proposed: yes.
3. **The arm64 route is a release act**, run after the x64 and Windows routes, and only on the Navigator's "publique", as they are. `prepare` may be run earlier. Proposed: yes.
4. **The tester replaces his Intel app** with the arm64 one, copying nothing aside. The way back is the Intel DMG. Proposed: yes.
5. **The proof of the update is the next release** after the first arm64 one, and CV-018 stays open until then. Proposed: yes.

## Scope

- **TS-1** adds the arm64 route to the release guide (`docs/release/versioned-macos-release.md` already links it) and to the Journey's release instruction, and records that arm64 follows the other two routes.
- **US-1** is the release act and the tester's install, with his report.
- **US-2** is the update proof at the following release, with his report.

Out of scope: the site (DS-005), the voice component (CR326), notarization (CV-009), any change in how the app updates.

## Order

TS-1 now. US-1 when the Navigator merges CV-018 and asks for a release. US-2 at the release after.

## Done Condition

As in the [story](index.md).

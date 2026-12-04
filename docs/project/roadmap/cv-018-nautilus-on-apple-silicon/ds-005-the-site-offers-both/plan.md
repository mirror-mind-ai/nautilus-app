[< Story](index.md)

# Delivery Story Plan - CV-018.DS-005

**Journey:** mirror-desktop (the change is made in `mirror-mind-website`)
**Method:** ariad
**Navigator Flow Unit:** delivery_story
**Status:** approved by the Navigator on 2026-12-04 ("plano da DS-005 aprovado"), with its four decisions as proposed.

## Delivery Story

The Site Offers Both

## Pull

Pulled on 2026-12-04, after DS-004 was planned. Nothing in this story is built in this repository.

## Objective

Say plainly on the site that Nautilus runs natively on an Apple chip, give the two downloads, and do it only when it is true and the link answers.

## What I read in the site's repository (2026-12-04, read only; nothing there was changed)

The site is the repository `mirrormind-site`, the Journey `mirror-mind-website`. Its `README.md` says that **a merge to `main` that touches `site/` or `nautilus/` publishes that tree to the VPS**, and that the team's agreement is a branch and a pull request, with the author merging once the checks are green; `scripts/check-site.py` runs on pull requests and checks links, assets and required pages. Its working tree has changes of its own that are not part of this work.

Six pages carry the macOS download or its caveat, each in two languages:

| Page | Where | What it says today |
|------|-------|--------------------|
| The Nautilus page, own domain | `nautilus/index.html`, `nautilus/pt-br/index.html` | a macOS button to `.../downloads/macos/nautilus-latest.dmg`, a Windows button, and "On macOS, built for Intel Macs; Apple Silicon is not tested yet" |
| The Nautilus page, main site | `site/en/nautilus/index.html`, `site/pt-br/nautilus/index.html` | the same |
| The macOS install page | `site/en/install/macos/index.html`, `site/pt-br/instalar/macos/index.html` | "Built for Intel Macs; Apple Silicon is not tested yet", the Gatekeeper steps, and the macOS button (English page) |

## What depends on the other Journey, and what does not

| Depends on | Why |
|------------|-----|
| **`mirror-mind-website`** | It owns the six pages and the check; the change is its pull request, in its voice and design |
| **`mirror-mind-website`, its merge rule** | A merge publishes at once; the merge is the author's, on green, and here also the Navigator's word |
| **This Journey, the first arm64 release (DS-004 US-1)** | The arm64 link must answer before the site names it; a button to a missing file is worse than none |
| **This Journey, the update proof (DS-004 US-2)** | The Navigator decided that the site opens the build to others only after the tester has used it through an update |
| **This Journey, the link contract (below)** | The site needs the exact, stable URLs and what each file is |
| **This Journey, the voice (CR326)** | The pages must say that the Apple chip build has no voice yet, until it has |
| **The Navigator** | The wording of the two buttons, and whether the arm64 download keeps a guessable address |

What does not depend on the other Journey: the build, the route, the download files and the release notes of this repository.

## The Link Contract (from this Journey, built in DS-003)

| What | Address |
|------|---------|
| Apple chip download | `https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest-arm64.dmg` |
| Its checksums | `https://updates.mirrormind.sh/nautilus/downloads/macos/SHA256SUMS-macos-arm64.txt` |
| Its description, for any script | `https://updates.mirrormind.sh/nautilus/downloads/macos/latest-arm64.json` (`version`, `dmg`, `sha256`, `bytes`, `releaseNotes`) |
| Intel download, unchanged | `https://updates.mirrormind.sh/nautilus/downloads/macos/nautilus-latest.dmg` |
| Windows download, unchanged | `https://updates.mirrormind.sh/nautilus/downloads/windows/nautilus-latest-setup.exe` |

The pages link the DMGs directly; none of them reads a `latest.json`, so the site needs no script.

## Proposed Content (for the website Journey to adapt in its own voice)

- **Two macOS buttons**, English: "Download for Mac with Apple chip (M1 or later)" and "Download for Mac with Intel chip"; Portuguese: "Baixar para Mac com chip Apple (M1 ou posterior)" and "Baixar para Mac com chip Intel". A browser cannot tell the two apart (Safari reports an Intel Mac even on an Apple chip), so the site does not guess and the person chooses.
- **How to tell**, one line beside them: Apple menu, About This Mac, then "Chip" (Apple M-something) or "Processor" (Intel).
- **The caveat** becomes: "Alpha. On macOS there are two builds, for Apple chip and for Intel; neither is signed or notarized yet. The Apple chip build has no voice transcription yet. On Windows, the installer is not code-signed yet." (Portuguese to match.)
- **The install page** keeps the Gatekeeper steps (the Apple chip build is ad hoc sealed, not notarized, so the first opening is the same) and names both buttons.
- A person with an Intel app who is on an Apple chip is told nothing new: the Intel app keeps working and updating; moving to the native build is a new download.

## Risks

- **A site that runs ahead of the release.** The merge publishes at once; the gate below is the protection.
- **A person on an Apple chip who clicks Intel.** It works (under Rosetta, with the slow first opening CR299 recorded), so the page says which to pick.
- **The tester's build is still unnoticed.** Until the gate opens, nothing changes on the site.
- **Two sources of the "Intel only" wording.** The release notes of earlier alphas say it and stay as history; the notes of the release that carries arm64 say the new thing (this repository, in that release).

## Gate Before the Site Changes

1. The first arm64 release is published and its three arm64 URLs answer with its bytes (the route verified them).
2. The tester has updated an arm64 app through the update of a later release (DS-004 US-2), or the Navigator waives it, in his words.
3. The Navigator says the site may change. The website Journey makes its branch and pull request; the author merges on green with the Navigator's word.

## Decisions to Confirm

1. **The site shows two explicit buttons** and does not try to detect the chip. Proposed: yes.
2. **The gate is the three conditions above.** Proposed: yes.
3. **This Journey writes the hand-off; the website Journey makes the change.** Proposed: yes; I do not touch the site's repository.
4. **The arm64 download address stays as it is** (guessable). If the Navigator prefers it unlisted until the gate opens, the name changes before the first publication. Proposed: keep.

## Scope

- **TS-1:** the hand-off for the website Journey, as a file in this repository that the Navigator carries or that the website Journey reads.
- **US-1:** the site's change, in the other Journey, after the gate.

Out of scope: the site's design, the Windows pages, the release notes of past alphas, notarization.

## Done Condition

As in the [story](index.md).

[< CV-018](../index.md)

# CV-018.DS-005 - The Site Offers Both

**Status:** ✅ Done 2026-12-19, the Navigator saying the bundle is on the site. Read on the live page `mirrormind.sh/en/install/macos/` the same day: it links `nautilus-latest-arm64.dmg` beside `nautilus-latest.dmg`, the arm64 DMG answers 200, and the text "Intel only" is not on the page. The site is owned by another Journey; this record holds what was read.

## Outcome

A person who opens the Nautilus pages on `mirrormind.sh` and `nautilus.mirrormind.sh` can download the build made for their Mac, Apple chip or Intel, and the pages no longer say that Apple Silicon is untested. Windows is unchanged.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-005.TS-1](cv-018-ds-005-ts-1-the-hand-off-to-the-website-journey/index.md) | The Hand-off to the Website Journey | Technical Story | A written hand-off names every page, the exact links, the copy in both languages, and the conditions under which the site may change | 🟡 Candidate |
| [CV-018.DS-005.US-1](cv-018-ds-005-us-1-choose-your-mac-on-the-site/index.md) | Choose Your Mac on the Site | User Story | The pages offer an Apple chip download and an Intel one, with how to tell which Mac one has, and say what the Apple chip build does not yet have | 🟡 Candidate |

## Done Condition

The website Journey's pull request is merged with the Navigator's word after the gate of the [plan](plan.md), the served pages are checked, and both download links answer with the current release.

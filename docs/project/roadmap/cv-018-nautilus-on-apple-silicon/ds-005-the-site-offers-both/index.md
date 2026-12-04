[< CV-018](../index.md)

# CV-018.DS-005 - The Site Offers Both

**Status:** 🔵 In progress. Pulled by the Navigator on 2026-12-04. The change itself is made in another Journey, `mirror-mind-website`, which owns the site; this story is the contract and the hand-off, and it waits to be *used* until the first arm64 release has settled with its tester. The [plan](plan.md) is a proposal awaiting approval.

## Outcome

A person who opens the Nautilus pages on `mirrormind.sh` and `nautilus.mirrormind.sh` can download the build made for their Mac, Apple chip or Intel, and the pages no longer say that Apple Silicon is untested. Windows is unchanged.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| [CV-018.DS-005.TS-1](cv-018-ds-005-ts-1-the-hand-off-to-the-website-journey/index.md) | The Hand-off to the Website Journey | Technical Story | A written hand-off names every page, the exact links, the copy in both languages, and the conditions under which the site may change | 🟡 Candidate |
| [CV-018.DS-005.US-1](cv-018-ds-005-us-1-choose-your-mac-on-the-site/index.md) | Choose Your Mac on the Site | User Story | The pages offer an Apple chip download and an Intel one, with how to tell which Mac one has, and say what the Apple chip build does not yet have | 🟡 Candidate |

## Done Condition

The website Journey's pull request is merged with the Navigator's word after the gate of the [plan](plan.md), the served pages are checked, and both download links answer with the current release.

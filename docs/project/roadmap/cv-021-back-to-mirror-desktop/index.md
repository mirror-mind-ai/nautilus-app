[< Roadmap](../index.md)

# CV-021 - Back to Mirror Desktop

**Status:** 🟡 Planned. Opened on 2026-12-31 by the Navigator, from the validated capture of [CR444](../../refinement/rs047-back-to-mirror-desktop/cr444-back-to-mirror-desktop.md) (RS047). DS-001 is the only Delivery Story written; the others are drafted in CR444 and are not opened.

## Outcome

The app is called Mirror Desktop again, on every platform, in what a person sees and in the machine coordinates that CV-013 moved (bundle identifier, app-data folder, update channel, release line). The few installed apps, five on Windows and two on Intel Macs, are carried to it live, one at a time, with their state, and the old app is kept until the person lets it go.

## Why (Navigator, 2026-12-31)

CV-013 renamed the app to Nautilus for Mirror on 2026-11-03, reading Mirror as an ecosystem of front ends to the Core and not as one canonical desktop experience. That reading changed: the bet on the ecosystem came before the ecosystem existed, and two names for what a person meets as one thing now hurt the Mirror's marketing. Nautilus remains the family of `nautilus-framework` and `nautilus-protocol`.

## Decisions (Navigator, 2026-12-31)

| Decision | Reason |
|----------|--------|
| The coordinates move too, by a carry script run live with each person | There are about seven installations, all known by name; the cost of keeping a `nautilus` identifier under a Mirror Desktop name is greater than the cost of seven carries |
| No notice built into the app for the old folder | Not worth building for seven machines the Navigator attends himself |
| Measure the Windows questions first, on a VM with a throwaway home, and build nothing for production | The Windows installer, updater and state have never been seen crossing a name |
| The Journey id stays `mirror-desktop` | It already matches the name |

## Not in This Capability

The Journey's folder and the repository's name (CV-013.DS-007 decided them; a separate word); the notice in the app; Linux (nobody has it installed); signing (CV-009, which waits on Apple and is better done under the final name).

## Delivery Stories

| Code | Delivery Story | Outcome | Status |
|------|----------------|---------|--------|
| [CV-021.DS-001](ds-001-measure-the-windows-questions/index.md) | Measure the Windows Questions | Each open Windows question of CR444 is answered by what a Windows VM showed, with a throwaway home | 🟡 Planned |

Drafted in CR444, not opened: rename what is seen and move the identifier, channel and release line together as one line; carry the state, with the script for Windows and for Intel Macs, then each carry live.

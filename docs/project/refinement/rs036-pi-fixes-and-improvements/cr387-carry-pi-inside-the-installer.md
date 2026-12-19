[< RS036](index.md)

# CR387: Carry Pi Inside the Installer

**Status:** captured 2026-12-19; nothing built
**Difficulty (estimated):** large, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator discarded CV-011 (Embedded Pi): it described how the app is built and not a value to the person, and the part that may matter, a first opening that downloads nothing, left as a Change Request.

## Friction

Pi is installed from the npm registry at first run (`pi-install.mjs`, with every package's hash checked), so a person's first opening needs the network and passes through the Install Pi screen. Whether that fails or bothers anyone in the field is not recorded.

## What Is Known

Read from CV-011 and the code, not built.

- The app carries Node and the Core and installs Pi into a folder it owns, one folder per version and lockfile.
- CV-011 asked for Pi hosted in the app's own process. That is a change in how the app is built, and the Navigator found no value to the person in it. Hosting stays a possible means, not the goal.
- If Pi travelled inside the installer, the Install Pi screen and the reinstall of [CR386](cr386-reinstall-pi-by-itself-when-the-app-moves-its-pin.md) would no longer be needed. The model CRs, [CR384](cr384-let-a-new-claude-model-appear-without-a-release.md) and [CR385](cr385-refresh-the-models-from-settings.md), stand either way.
- CV-011's own order said it would move ahead only if the first-run Pi install failed for new people in the field.

## Not Known

Whether the first-run install fails or is slow for anyone; what Pi in the installer costs in size on each system; whether a person who uses Pi in a terminal is affected.

## To Plan When It Is Pulled

Pulled only if the first-run install is seen failing, or if keeping the pin moving becomes a burden. Then measure the size, decide hosting or only shipping, and plan test first.

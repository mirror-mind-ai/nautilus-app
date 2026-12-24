[< RS043](index.md)

# CR415: Let the Person Zoom the Interface and Remember It

**Status:** captured 2026-12-22; nothing built
**Difficulty (estimated):** medium, from the unknowns and the work each CR names; the Navigator corrects it
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-22, from a user's report and the Navigator's agreement to take it into the workbench.

## Friction

The text is small for the person. Today they set 135% on Windows from the command line, which the app does not offer.

## Read Before Capturing (2026-12-22), Not Run

Zoom can be turned on in Tauri with zoomHotkeysEnabled, an untested suggestion from the report. The app's own preference for scale was not read. Not run.

## What Is Wanted

Zoom is available from a shortcut and the mouse, stays off until the person uses it, and the level is kept between launches. The 135% the reporter uses can be set without the command line.

## Verify Before Building

Whether zoomHotkeysEnabled works on WebKit (macOS) and WebView2 (Windows) in this Tauri version. Whether a stored scale is better than the shortcut. The Navigator chooses between them before building.

## Acceptance

The level is kept after a restart; the shortcut resets to 100% on request; layout does not break at 135% and at 200%.

## Falsifier

Zoom works on one platform only, or the stored level is lost when the app updates.

## Not Done

- Everything: nothing is built.

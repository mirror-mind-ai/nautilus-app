[< RS036](index.md)

# CR381: A Journey Icon From an SVG

**Status:** dismissed 2026-12-19: the Navigator said it already works today. Not verified in the code by this record; if it does not, capture it again with what is missing
**Driver:** Navigator
**Delivery:** none yet
**Requested:** on 2026-12-19, when the Navigator closed CV-017: its DS-007 was outside the Outcome and left the capability as a Change Request. It was a candidate story of four steps (CV-017.DS-007, kept as the source).

## Friction

A new Journey has no image of its own. The agent that sets it up could propose one, and the person would choose whether it becomes the Journey's image.

## What Is Known

Read from the story, not built.

- The agent writes only `icon.svg` in the Journey's folder; the app checks the file (a 1024 viewBox, at most three colours; no text, scripts, external references or embedded images), draws it to an image in the webview and offers it as the Journey's image (CR302) on the person's word.
- The story's four steps (the validator, the drawing and one new native command to read the file, a trial over about ten example Journeys, and the invitation on the level card) are in [CV-017.DS-007](../../roadmap/cv-017-journeys-ready-to-work-in/ds-007-a-journey-icon-from-an-svg/index.md).
- The invitation was to open to everyone only after the trial.

## Not Known

Whether four steps are still one change; whether the trial over ten Journeys is still wanted; what the agent draws at 32 pixels.

## To Plan When It Is Pulled

Decide first whether this stays one CR or becomes a small capability of its own; then the validator with its tests first, as the story orders.

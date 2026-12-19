[< CV-017](../index.md)

# CV-017.DS-007 - A Journey Icon From an SVG

**Status:** ➡️ Became [CR381](../../../refinement/rs036-journey-and-pi-setup-improvements/cr381-a-journey-icon-from-an-svg.md) on 2026-12-19, when CV-017 closed; this page is its source.

## Outcome

The agent can propose a Journey's icon by writing `icon.svg` in the Journey's folder. The app checks the
file, draws it to an image in the webview and offers it as the Journey's image (CR302) on the person's
word. The invitation is opened to everyone only after a trial over example Journeys.

## Candidate Stories

| Code | Story | Type | Outcome | Status |
|------|-------|------|---------|--------|
| CV-017.DS-007.TS-1 | Check the SVG | Technical Story | A pure validator accepts a 1024 viewBox with at most three colours and refuses text, scripts, external references and embedded images | 🟡 Candidate |
| CV-017.DS-007.TS-2 | Draw the SVG and Hand It to the Journey Image | Technical Story | The webview draws a valid `icon.svg` to a PNG and passes it to the existing import of CR302; reading the file from the folder needs one new native command | 🟡 Candidate |
| CV-017.DS-007.TS-3 | Ten Journeys Before Everyone | Technical Story | The agent drafts icons for about ten example Journeys, and each is passed through the validator and looked at at 32 pixels before the invitation opens | 🟡 Candidate |
| CV-017.DS-007.US-1 | An Invitation to Make an Icon | User Story | The level card invites an icon, the agent writes only `icon.svg`, and the person chooses whether it becomes the Journey's image | 🟡 Candidate |

## Order

TS-1 needs nothing. TS-2 needs TS-1. TS-3 needs TS-2. US-1 needs TS-3 and DS-004's level card.

## Done Condition

Every story above is done, the trial of TS-3 is recorded with the icons it refused and why, and a
Journey in the dev app carries an image that started as its agent's `icon.svg`.

**Already done in DS-004 (2026-12-01).** The opening message of Start and set up asks the agent to draw
`icon.svg` and to convert it to `icon.png` with a tool the machine already has, and to say so when there is
none. When this Delivery Story makes the app convert the SVG, that conversion sentence leaves the message
(the Navigator's decision), and the agent writes only `icon.svg`.

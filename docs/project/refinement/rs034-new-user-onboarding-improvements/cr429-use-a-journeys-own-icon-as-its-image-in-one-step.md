[< RS034](index.md)

# CR429: Use a Journey's Own Icon as Its Image in One Step

**Status:** done 2026-12-29, built and closed with [CR440](cr440-the-first-run-walk-journey-and-persona-creation.md), merged as `cc0547c1`.
**Difficulty (estimated):** small: one button and one native command, beside the persona's of CR425, which it can follow
**Driver:** Navigator
**Delivery:** none yet
**Moved:** from RS037 to RS034 by the Navigator on 2026-12-29, to build with the onboarding setup: the setup message of a Journey and of a persona also asks the agent to tell the person to choose the icon it drew, in the Edit Journey button that CR429 adds.
**Requested:** by the Navigator on 2026-12-26, deciding CR425 (RS045, Turn 2): the persona gets a button that takes the icon its agent drew at the desk as its image, and a Journey, whose setup message asks the agent for the same icon, has no such button. The two should not differ; this CR is the Journey's side, for later.
**Manual:** the page that says how a Journey's image is chosen, and its Portuguese pair, in the same commit as the build.

## Friction

A Journey's setup message (CR375, `src/domain/journeyOpeningMessage.ts`) asks the agent to draw `icon.svg` at the root of the Journey's
folder and convert it to `icon.png`. The app never uses that file as the Journey's image: to see it in the sidebar the person opens the
Journey's appearance, chooses **Custom image**, and finds the file in the dialog by hand. After CR425 a persona does it in one click from
the icon its desk holds, so the two surfaces that ask the agent for the same thing treat its result differently.

## What the Code Does Today (read 2026-12-26, not run)

- A Journey's custom image is imported only through the file dialog: `import_journey_custom_image` in `src-tauri/src/journey_appearance.rs`
  opens it and passes the chosen path to `import_at`, which normalizes the file (`normalized_png`) into the home's app data. Called from
  `chooseJourneyCustomAppearance` in `src/app/App.tsx`.
- Nothing in the app reads the `icon.png` at a Journey's folder (searched in `src/` and `src-tauri/src/`; the only `icon.png` read is the
  app's own icons).
- CR425 (RS045) builds the persona's side: a native command that reads the desk's `icon.png` and imports it through the same normalization,
  and a button in the persona's form shown only when that file exists.

## What Is Wanted

- Where a Journey's image is chosen, a button that uses the Journey's own `icon.png` as its custom image, shown only when the file is at the
  root of the Journey's folder; the same normalization as a file chosen in the dialog; the agent never writes in the app's data.
- Nothing automatic: a Journey with an image keeps it until the person chooses.

## Decisions This Asks Of The Navigator

- Where the button stands among the Journey's appearance choices, and whether it is offered when the Journey already has a custom image.

## Acceptance

- A Journey whose folder holds `icon.png` takes it as its image in one step; one without the file shows no button. Seen in a dev build by the
  Navigator in a rehearsal home, never the production home.

## Falsifier

A Journey's image changes without the person choosing it, or the button reads a file outside the Journey's folder.

## Not Done

- Everything: nothing is built.

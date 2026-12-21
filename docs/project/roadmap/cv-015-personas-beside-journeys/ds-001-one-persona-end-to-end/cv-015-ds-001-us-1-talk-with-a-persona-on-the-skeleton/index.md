[< Parent](../index.md)

# CV-015.DS-001.US-1 - Talk With a Persona on the Skeleton

**Status:** ✅ Done as Part 1 of DS-001. Validated by the Navigator in the dev app on 2026-12-21 ("Parte 1 Validada"), with the six steps of the test guide done. The code lives on the branch
`cv-015-ds-001-one-persona-end-to-end`, which never reaches `main`; what it proved is carried by Part 2.
**Type:** User Story (Part 1)

---

## User Story

As the Navigator validating the skeleton,
I want to open a persona from the Personas tab in the dev app and talk with it in its own conversation,
So that I see the sync carry a persona turn end to end before any Core change is made.

## Outcome

In the dev app bound to an opted-in rehearsal home, clicking a persona in the Personas tab (CR367)
opens its place with two views: **Conversation**, the persona's one continuous conversation on the same
surface a Journey uses, and **Prompt**, the persona screen CR217 built, unchanged. The header names the
persona with its image or medal (CR218, CR234). A turn streams and settles; after a restart the
conversation is where it was. A Journey opened afterwards shows its own conversation, as today.
Outside the skeleton's fence, the Conversation view says it is not available yet, and Prompt works as
today.

In Part 1 the Mirror may still route another persona on a given turn; holding the persona is US-2's.

## Acceptance Behavior

```text
Given the dev app on an opted-in rehearsal home
When the Navigator clicks the Strategist
Then the Strategist's place opens on Conversation, with its name and image in the header

Given the Strategist's conversation
When the Navigator sends a message
Then the answer streams as in a Journey, and the turn settles

Given a conversation with the Strategist
When the app restarts and the Navigator clicks the Strategist again
Then the same conversation is there

Given a Journey selected after the persona
When its conversation opens
Then it is the Journey's own conversation, unchanged
```

## Scope

- The selection of a persona as a conversation subject in the frontend, through TS-1's module.
- English copy; the light themes through `--ui-text` and `--ui-muted`; the macOS 12 floor of the
  frontend; tests with `renderToStaticMarkup`.

## Out Of Scope

- Journal and Settings views, and the drawing of the persona's place (DS-004).
- The manual: Part 1 does not reach `main` or a release. US-2 carries the manual line.

## Validation

The Navigator opens the dev app bound to a rehearsal home (the command is given in the turn that asks
for validation), talks with the Strategist, restarts the app, returns to the conversation, and opens a
Journey to see it unchanged.

## Evidence (2026-12-21)

- **The click.** A persona row in the Personas tab now calls `selectPersonaConversation`, which
  selects the persona's key as a Journey is selected; the row of the selected persona is marked. A
  persona's name beside an answer still opens the CR217 screen, through `PersonaOpenerContext`.
- **The place.** `src/app/PersonaPlaceHeader.tsx`: the persona's image or glyph where a Journey's mark
  stands, and a tablist of two views, Conversation (selected) and Prompt (opens the CR217 screen),
  where the altitudes stand. Light themes through `--ui-text` and `--ui-muted`.
- **The first open** shows the Journey opening's plain Start, without the setup offer; Start runs
  TS-3's provisioning. Outside the fence it fails with the bridge's plain sentence, which the opening
  shows as it shows any start failure.
- **Registry consumers**: the audit is in TS-5.
- **The rehearsal home** (named by the agent at the Navigator's word, 2026-12-21):
  `~/Mirror Homes/cv015-personas`, beside the earlier rehearsal homes, made by
  `scripts/dev_ts_home.mjs` with the pinned Core. A one-off script outside the repository
  (`~/.cache/nautilus-cv015-rehearsal/seed.mjs`) created the persona `estrategista` with a neutral
  prompt and wrote `rehearsal-home.json`. The dev app's binding was moved to it; the previous one,
  `~/Mirror Homes/cv017-ds002`, is kept beside as `runtime-home.v2.json.before-cv015`, to be restored
  after validation.
- **The dev app starts with the feature.** `npm run tauri:dev -- --features persona-skeleton` built with
  `development-channel,persona-skeleton`, launched, and created the home's own state folder and
  registry. Clicking, sending and restarting are the Navigator's validation.

[< Parent](../index.md)

# CV-015.DS-001.US-1 - Talk With a Persona on the Skeleton

**Status:** 🟡 Planned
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

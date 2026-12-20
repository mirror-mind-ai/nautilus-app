[< Parent](../index.md)

# CV-015.DS-001.US-1 - Talk With a Persona From the Personas Tab

**Status:** 🟡 Planned
**Type:** User Story

---

## User Story

As a person who wants to talk with one of my personas, not with a Journey,
I want to open a persona from the Personas tab and talk with it in its own conversation,
So that I can choose the Role I talk with, keep talking with it, and find the conversation again.

## Outcome

In the Personas tab (CR367), clicking a persona opens its place. The place shows two views:
**Conversation**, the persona's one continuous conversation on the same conversation surface a
Journey uses, and **Prompt**, the persona screen CR217 built, unchanged. The header names the persona
with its image or medal (CR218, CR234). Every answer is signed by that persona. After a restart, the
persona's conversation is where it was. A Journey opened afterwards shows its own conversation, as
today.

## Acceptance Behavior

```text
Given the Personas tab
When the person clicks the Strategist
Then the Strategist's place opens on Conversation, with its name and image in the header

Given the Strategist's conversation
When the person sends a message
Then the answer streams as in a Journey and is signed by the Strategist,
  and so is every later answer, whatever the subject

Given a conversation with the Strategist
When the app restarts and the person clicks the Strategist again
Then the same conversation is there

Given the Strategist's place
When the person chooses Prompt
Then the persona screen opens as it does today

Given a Journey selected after the persona
When its conversation opens
Then it is the Journey's own conversation, unchanged
```

## Scope

- The selection of a persona as a conversation subject in the frontend, through TS-1's module.
- English copy; the light themes through `--ui-text` and `--ui-muted`; the macOS 12 floor of the
  frontend; tests with `renderToStaticMarkup`.
- The manual: on 2026-12-20 no page of `docs/manual/` covers personas (CV-019.DS-003 plans the user
  guide). If one exists when this story is built, it changes in the same commit, English first;
  otherwise the story's evidence says why no page changed.

## Out Of Scope

- Journal and Settings views, and the drawing of the persona's place (DS-004).
- Specific conversations under a persona (DS-005).
- Recent, Pinned or a tree for personas.

## Validation

The Navigator opens the dev app bound to a rehearsal home (the command is given in the turn that asks
for validation), talks with the Strategist, restarts the app, returns to the conversation, and opens a
Journey to see it unchanged.

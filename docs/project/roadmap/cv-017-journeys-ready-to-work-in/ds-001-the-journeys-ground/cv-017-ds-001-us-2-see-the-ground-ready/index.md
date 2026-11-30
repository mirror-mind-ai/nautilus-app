[< Parent](../index.md)

# CV-017.DS-001.US-2 - See the Ground Ready

**Status:** ✅ Done

Closed by the Navigator on 2026-11-30 ("aceito. feche a ds").
**Type:** User Story

---

## User Story

As a person who has just created a Journey,
I want to find its folder and its starting files in the Agentic Field,
So that I can see where what is worth keeping will go.

## Outcome

Right after creation, the Agentic Field of the new Journey shows `project/`, `process/` and
`product/` with their five files, each readable in the viewer, and the project readme carries the
Journey's name and description.

## Acceptance Behavior

```text
Given a Journey just created with "Create a folder for me"
When the person opens its Agentic Field
Then the three folders and the five files are there,
  and the project readme shows the Journey's name and description

Given a Journey created in an existing folder that already held a project readme
When the person opens that readme
Then it is the person's own text, unchanged
```

## Scope

- The Agentic Field as it is today; no change to it is expected.

## Out Of Scope

- The briefing, the level card and the canvas strip, which come with DS-002, DS-004 and DS-005.

## Validation

The Navigator's look in the dev app, on the Journeys made for US-1.

## Evidence

Built on 2026-11-29. No change to the Agentic Field was needed, so this story added one test that
characterizes it, and that test passed on its first run: it is evidence that the field already shows
the ground, not a test that drove a change.

`the_agentic_field_lists_the_three_folders_and_the_five_files_of_a_new_ground` (`journey_ground.rs`)
creates a ground in a temporary folder and lists it with `list_journey_documentation_at`, the function
the field uses. The top level holds `process`, `product` and `project`; each of their five files is a
file whose preview kind is Markdown, so it opens in the viewer. The omitted names (hidden folders,
`node_modules`, `dist`, `build` and the like) do not touch any of them.

**What this does not show.** That the field, in the running app, shows them right after a create: the
tree it reads is the Journey's registered folder, and whether the app reloads that view when the Journey
appears has not been observed. That, and the project readme carrying the name and the description as
seen in the viewer, are the Navigator's look in the dev app. The case of an existing folder that held a
project readme is covered by the TS-2 tests, which assert the file is byte for byte as it was.
